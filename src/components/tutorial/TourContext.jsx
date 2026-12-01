import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { setTutorialLocked } from '../../utils/tutorialLock';
import { useDemo } from '../../context/DemoContext';
import TourOverlay from './TourOverlay';

// One tour at a time.
//  kind "page":  a look-only tour of the REAL page. Changes are refused (tutorialLock) and the page is inert.
//  kind "demo":  the guided tour of the sample company. It may move between pages.
const TourContext = createContext(null);
const IDLE = { active: false, startTour: () => {}, stopTour: () => {} };
export const useTour = () => useContext(TourContext) || IDLE;

export function TourProvider({ children }) {
  const [tour, setTour] = useState(null);
  const tourRef = useRef(null);
  tourRef.current = tour;
  const location = useLocation();
  const pathRef = useRef(location.pathname);
  pathRef.current = location.pathname;
  const navigate = useNavigate();
  const { exit } = useDemo();
  const seq = useRef(0);

  const stopTour = useCallback((reason = 'stopped') => {
    const current = tourRef.current;
    if (!current) return;
    tourRef.current = null;
    setTour(null);
    if (current.onClose) current.onClose(reason);
  }, []);

  const startTour = useCallback(({ steps, kind = 'page', lock = kind === 'page', pageId = null, onClose = null }) => {
    if (!steps || !steps.length) return;
    seq.current += 1;
    setTour({ id: seq.current, steps, kind, lock, pageId, onClose, startPath: pathRef.current });
  }, []);

  // Look-only: while a page tour runs, every change is refused on this device. Always switched off again.
  const locked = Boolean(tour?.lock);
  useEffect(() => {
    if (!locked) return undefined;
    setTutorialLocked(true);
    return () => setTutorialLocked(false);
  }, [locked]);

  // The page behind the tour cannot be clicked or reached with the keyboard
  const active = Boolean(tour);
  useEffect(() => {
    if (!active) return undefined;
    const root = document.getElementById('root');
    if (!root) return undefined;
    root.setAttribute('inert', '');
    return () => root.removeAttribute('inert');
  }, [active]);

  // Leaving the page (back button, a link) ends a page tour
  // (the page may take a moment to appear after the tour starts, so only a change AFTER arriving counts)
  const arrivedFor = useRef(0);
  useEffect(() => {
    if (!tour || tour.kind !== 'page') return;
    if (location.pathname === tour.startPath) arrivedFor.current = tour.id;
    else if (arrivedFor.current === tour.id) stopTour('route');
  }, [location.pathname, tour, stopTour]);

  const goTo = useCallback((to, leaveDemo) => {
    stopTour('cta');
    if (leaveDemo) exit();
    navigate(to);
  }, [stopTour, exit, navigate]);

  const value = useMemo(() => ({ active, startTour, stopTour }), [active, startTour, stopTour]);

  return (
    <TourContext.Provider value={value}>
      {children}
      {tour && (
        <TourOverlay
          key={tour.id}
          steps={tour.steps}
          kind={tour.kind}
          onClose={stopTour}
          onCta={(to) => goTo(to, tour.kind === 'demo')}
        />
      )}
    </TourContext.Provider>
  );
}
