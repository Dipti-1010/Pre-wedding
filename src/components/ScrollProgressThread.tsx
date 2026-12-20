import React, { useEffect, useState } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';

const SCENES = [
  { id: 'top', number: '01', label: 'Opening' },
  { id: 'story', number: '02', label: 'Prelude' },
  { id: 'featured', number: '03', label: 'Cinema Reel' },
  { id: 'chapters', number: '04', label: 'Chapters' },
  { id: 'gallery', number: '05', label: 'The Journey' },
  { id: 'epilogue', number: '06', label: 'Epilogue' },
];

export const ScrollProgressThread: React.FC = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  const [activeScene, setActiveScene] = useState(SCENES[0]);
  const [showPill, setShowPill] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowPill(window.scrollY > 240);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const match = SCENES.find((s) => s.id === entry.target.id);
            if (match) setActiveScene(match);
          }
        });
      },
      { rootMargin: '-35% 0px -45% 0px', threshold: 0.01 }
    );

    SCENES.forEach((scene) => {
      const el = document.getElementById(scene.id);
      if (el) observer.observe(el);
    });

    return () => {
      window.removeEventListener('scroll', onScroll);
      observer.disconnect();
    };
  }, []);

  return (
    <>
      {/* Razor-thin top scroll progress thread */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX, transformOrigin: 'left' }}
        className="fixed inset-x-0 top-0 z-[75] h-[2px] bg-gradient-to-r from-[#B69A72] via-[#D8C1A0] to-[#F7F3ED]"
      />

      {/* Discreet bottom-left floating scene readout on desktop */}
      <motion.div
        aria-hidden="true"
        initial={false}
        animate={{ opacity: showPill ? 1 : 0, y: showPill ? 0 : 12 }}
        transition={{ duration: 0.35 }}
        className="pointer-events-none fixed bottom-6 left-6 z-40 hidden items-center gap-3 border border-[#D8C1A0]/25 bg-[#10100F]/75 px-4 py-2 text-[#F7F3ED] backdrop-blur-md lg:flex"
      >
        <span className="font-editorial text-sm tracking-widest text-[#D8C1A0]">
          {activeScene.number}
        </span>
        <span className="h-3 w-px bg-[#D8C1A0]/35" />
        <span className="text-[10px] font-medium uppercase tracking-[0.26em] text-[#F7F3ED]/85">
          {activeScene.label}
        </span>
      </motion.div>
    </>
  );
};
