import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDemo } from '../../context/DemoContext';
import { useTour } from './TourContext';
import { demoSteps } from '../../content/tutorials';
import { SAMPLE_SITE_PROJECT_ID } from '../../demo/ids';

// Starts the sample company for one role, opens its dashboard and begins the guided tour
export default function useStartDemoTutorial() {
  const { start } = useDemo();
  const { startTour } = useTour();
  const navigate = useNavigate();
  return useCallback((role) => {
    start(role);
    navigate('/dashboard');
    startTour({ kind: 'demo', lock: false, steps: demoSteps(role, { siteId: SAMPLE_SITE_PROJECT_ID }) });
  }, [start, startTour, navigate]);
}
