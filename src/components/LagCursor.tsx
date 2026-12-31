import React, { useEffect, useRef } from 'react';

/**
 * Refined #24 Lag Ring + #21 Hover Grow cursor follower.
 * Desktop mouse only (pointer: fine), respects prefers-reduced-motion,
 * keeps native cursor visible for full accessibility & precision.
 */
export const LagCursor: React.FC = () => {
  const ringRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!window.matchMedia('(pointer: fine)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ring = ringRef.current;
    if (!ring) return;

    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;
    let currentX = targetX;
    let currentY = targetY;
    let visible = false;
    let hovering = false;
    let pressed = false;
    let rafId = 0;

    const isInteractive = (el: EventTarget | null): boolean => {
      if (!(el instanceof Element)) return false;
      return Boolean(el.closest('button, a, input, select, textarea, summary, [role="button"], [role="tab"]'));
    };

    const onMove = (e: MouseEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      visible = true;
      hovering = isInteractive(e.target);
    };

    const onDown = () => {
      pressed = true;
    };

    const onUp = () => {
      pressed = false;
    };

    const onLeave = () => {
      visible = false;
    };

    const animate = () => {
      currentX += (targetX - currentX) * 0.16;
      currentY += (targetY - currentY) * 0.16;
      const scale = pressed ? 0.78 : hovering ? 1.55 : 1;
      ring.style.opacity = visible ? (hovering ? '0.85' : '0.48') : '0';
      ring.style.transform = `translate3d(${currentX}px, ${currentY}px, 0) translate(-50%, -50%) scale(${scale})`;
      ring.style.borderColor = hovering ? '#0EA5E9' : '#0A6CFF';
      ring.style.backgroundColor = hovering ? 'rgba(14, 165, 233, 0.12)' : 'transparent';
      rafId = window.requestAnimationFrame(animate);
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    window.addEventListener('mousedown', onDown, { passive: true });
    window.addEventListener('mouseup', onUp, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('mouseup', onUp);
      document.removeEventListener('mouseleave', onLeave);
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      ref={ringRef}
      aria-hidden="true"
      className="fixed top-0 left-0 w-7 h-7 rounded-full border-[1.75px] pointer-events-none z-[100]"
      style={{
        opacity: 0,
        transition: 'opacity 180ms ease, border-color 180ms ease, background-color 180ms ease',
        willChange: 'transform',
      }}
    />
  );
};
