import React, { useEffect, useState } from 'react';

/**
 * Lightweight, zero-dependency Confetti burst component
 * Renders charming animated particles that naturally fall and fade out.
 */
export default function Celebration({ duration = 3000, onComplete }) {
  const [particles, setParticles] = useState([]);

  useEffect(() => {
    const colors = ['#6366f1', '#ec4899', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6'];
    const count = 40;
    const generated = Array.from({ length: count }).map((_, i) => ({
      id: i,
      x: Math.random() * 100, // percentage across screen
      y: -10 - Math.random() * 20,
      size: 6 + Math.random() * 8,
      color: colors[Math.floor(Math.random() * colors.length)],
      delay: Math.random() * 0.4,
      duration: 1.5 + Math.random() * 1.5,
      rotation: Math.random() * 360,
      rotateSpeed: (Math.random() - 0.5) * 720,
      shape: Math.random() > 0.5 ? 'rect' : 'circle',
    }));

    setParticles(generated);

    const timer = setTimeout(() => {
      if (onComplete) onComplete();
    }, duration);

    return () => clearTimeout(timer);
  }, [duration, onComplete]);

  return (
    <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
      {particles.map((p) => (
        <div
          key={p.id}
          className="absolute"
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: `${p.size}px`,
            height: `${p.size * (p.shape === 'rect' ? 1.6 : 1)}px`,
            backgroundColor: p.color,
            borderRadius: p.shape === 'circle' ? '50%' : '2px',
            animation: `confetti-fall ${p.duration}s cubic-bezier(0.25, 0.46, 0.45, 0.94) ${p.delay}s forwards`,
            transform: `rotate(${p.rotation}deg)`,
          }}
        />
      ))}
      <style>{`
        @keyframes confetti-fall {
          0% {
            opacity: 1;
            transform: translateY(0vh) rotate(0deg) scale(1);
          }
          75% {
            opacity: 0.9;
          }
          100% {
            opacity: 0;
            transform: translateY(105vh) rotate(720deg) scale(0.6);
          }
        }
      `}</style>
    </div>
  );
}