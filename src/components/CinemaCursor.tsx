import React, { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';

/**
 * Refined champagne-gold magnetic cursor for desktop pointer devices.
 * Automatically disabled on touch screens and under prefers-reduced-motion.
 */
export const CinemaCursor: React.FC = () => {
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [hoverLabel, setHoverLabel] = useState<string | null>(null);
  const [hoveringInteractive, setHoveringInteractive] = useState(false);

  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);

  const ringX = useSpring(mouseX, { stiffness: 320, damping: 28, mass: 0.45 });
  const ringY = useSpring(mouseY, { stiffness: 320, damping: 28, mass: 0.45 });

  useEffect(() => {
    const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!canHover || reduced) return;

    setEnabled(true);
    document.documentElement.classList.add('has-cinema-cursor');

    const handleMove = (e: MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
      if (!visible) setVisible(true);

      const target = e.target as HTMLElement | null;
      if (!target) return;

      const photoTrigger = target.closest('[data-cursor]');
      if (photoTrigger) {
        setHoverLabel(photoTrigger.getAttribute('data-cursor'));
        setHoveringInteractive(true);
        return;
      }

      const clickable = target.closest('a, button, [role="button"]');
      setHoverLabel(null);
      setHoveringInteractive(Boolean(clickable));
    };

    const handleLeave = () => setVisible(false);

    window.addEventListener('mousemove', handleMove, { passive: true });
    document.addEventListener('mouseleave', handleLeave);

    return () => {
      document.documentElement.classList.remove('has-cinema-cursor');
      window.removeEventListener('mousemove', handleMove);
      document.removeEventListener('mouseleave', handleLeave);
    };
  }, [mouseX, mouseY, visible]);

  if (!enabled) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[100] hidden md:block"
      style={{ opacity: visible ? 1 : 0, transition: 'opacity 0.25s ease' }}
    >
      {/* Center pinpoint dot */}
      <motion.div
        style={{ x: mouseX, y: mouseY }}
        className="fixed left-0 top-0 -ml-[2.5px] -mt-[2.5px] h-[5px] w-[5px] rounded-full bg-[#D8C1A0]"
      />

      {/* Trailing luxury ring */}
      <motion.div
        style={{ x: ringX, y: ringY }}
        animate={{
          width: hoverLabel ? 68 : hoveringInteractive ? 42 : 28,
          height: hoverLabel ? 68 : hoveringInteractive ? 42 : 28,
          marginLeft: hoverLabel ? -34 : hoveringInteractive ? -21 : -14,
          marginTop: hoverLabel ? -34 : hoveringInteractive ? -21 : -14,
          borderColor: hoverLabel
            ? 'rgba(216, 193, 160, 0.9)'
            : hoveringInteractive
              ? 'rgba(182, 154, 114, 0.8)'
              : 'rgba(216, 193, 160, 0.45)',
          backgroundColor: hoverLabel ? 'rgba(16, 16, 15, 0.55)' : 'rgba(16, 16, 15, 0)',
        }}
        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        className="fixed left-0 top-0 flex items-center justify-center rounded-full border backdrop-blur-[2px]"
      >
        {hoverLabel && (
          <span className="text-[8px] font-medium uppercase tracking-[0.26em] text-[#F7F3ED]">
            {hoverLabel}
          </span>
        )}
      </motion.div>
    </div>
  );
};
