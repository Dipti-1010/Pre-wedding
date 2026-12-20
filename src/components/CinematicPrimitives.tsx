import React from 'react';
import { motion } from 'framer-motion';

interface SplitHeadlineProps {
  text: string;
  as?: 'h1' | 'h2' | 'h3';
  className?: string;
  delay?: number;
  immediate?: boolean;
}

/**
 * Word-by-word masked vertical slide reveal reminiscent of cinema title cards.
 */
export const SplitHeadline: React.FC<SplitHeadlineProps> = ({
  text,
  as = 'h2',
  className = '',
  delay = 0,
  immediate = false,
}) => {
  const words = text.split(' ');
  const Tag = as;

  return (
    <Tag className={className} aria-label={text}>
      {words.map((word, idx) => (
        <span key={`${word}-${idx}`} className="inline-block overflow-hidden align-top pb-[0.06em]">
          <motion.span
            aria-hidden="true"
            className="inline-block"
            initial={{ y: '108%', opacity: 0 }}
            {...(immediate
              ? { animate: { y: '0%', opacity: 1 } }
              : {
                  whileInView: { y: '0%', opacity: 1 },
                  viewport: { once: true, amount: 'some' },
                })}
            transition={{
              duration: 0.85,
              delay: delay + idx * 0.055,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            {word}
            {idx < words.length - 1 ? '\u00A0' : ''}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
};

interface ClipRevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  direction?: 'up' | 'left' | 'right' | 'center';
}

/**
 * Performant clip-path shutter reveal so photographs enter like opening film curtains.
 */
export const ClipReveal: React.FC<ClipRevealProps> = ({
  children,
  className = '',
  delay = 0,
  direction = 'up',
}) => {
  const initialClip =
    direction === 'up'
      ? 'inset(12% 0% 0% 0%)'
      : direction === 'left'
        ? 'inset(0% 12% 0% 0%)'
        : direction === 'right'
          ? 'inset(0% 0% 0% 12%)'
          : 'inset(6% 6% 6% 6%)';

  return (
    <motion.div
      initial={{ clipPath: initialClip, opacity: 0.9, scale: 1.02 }}
      whileInView={{ clipPath: 'inset(0% 0% 0% 0%)', opacity: 1, scale: 1 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration: 0.75, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

interface SceneDividerProps {
  from: 'dark' | 'light';
  to: 'dark' | 'light';
  label?: string;
}

/**
 * Smooth dark-to-light or light-to-dark atmospheric bridge between movie scenes.
 */
export const SceneDivider: React.FC<SceneDividerProps> = ({ from, to, label }) => {
  const fromHex = from === 'dark' ? '#171614' : '#F7F3ED';
  const toHex = to === 'dark' ? '#171614' : '#F7F3ED';
  const lineColor = to === 'dark' ? 'rgba(216,193,160,0.4)' : 'rgba(182,154,114,0.45)';
  const labelColor = to === 'dark' ? 'text-[#D8C1A0]' : 'text-[#B69A72]';

  return (
    <div
      aria-hidden="true"
      className="relative flex h-24 w-full items-center justify-center overflow-hidden md:h-32"
      style={{
        background: `linear-gradient(180deg, ${fromHex} 0%, ${toHex} 100%)`,
      }}
    >
      <div className="flex w-full max-w-4xl items-center justify-center gap-6 px-8">
        <span className="h-px flex-1" style={{ background: lineColor }} />
        {label ? (
          <span className={`text-[9px] font-medium uppercase tracking-[0.38em] ${labelColor}`}>
            {label}
          </span>
        ) : (
          <span className="h-1.5 w-1.5 rotate-45 border border-[#B69A72]" />
        )}
        <span className="h-px flex-1" style={{ background: lineColor }} />
      </div>
    </div>
  );
};
