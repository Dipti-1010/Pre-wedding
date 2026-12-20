import React from 'react';
import { motion } from 'framer-motion';

interface PetalSpec {
  id: number;
  left: string;
  size: number;
  delay: number;
  duration: number;
  driftX: number;
  rotateStart: number;
  kind: 'jasmine' | 'pink';
}

const FLOATING_PETALS: PetalSpec[] = [
  { id: 1, left: '3%', size: 19, delay: 0.0, duration: 11.2, driftX: 28, rotateStart: 0, kind: 'jasmine' },
  { id: 2, left: '7%', size: 16, delay: 2.1, duration: 12.8, driftX: -22, rotateStart: 40, kind: 'pink' },
  { id: 3, left: '11%', size: 15, delay: 4.3, duration: 11.8, driftX: 18, rotateStart: 90, kind: 'jasmine' },
  { id: 4, left: '15%', size: 20, delay: 1.4, duration: 13.5, driftX: -26, rotateStart: 25, kind: 'pink' },
  { id: 5, left: '19%', size: 14, delay: 3.6, duration: 12.0, driftX: 20, rotateStart: 115, kind: 'jasmine' },
  { id: 6, left: '23%', size: 17, delay: 0.7, duration: 13.2, driftX: -18, rotateStart: 60, kind: 'pink' },
  { id: 7, left: '27%', size: 16, delay: 5.1, duration: 11.6, driftX: 24, rotateStart: 145, kind: 'jasmine' },
  { id: 8, left: '31%', size: 18, delay: 2.8, duration: 14.0, driftX: -22, rotateStart: 15, kind: 'pink' },
  { id: 9, left: '35%', size: 15, delay: 6.0, duration: 12.4, driftX: 19, rotateStart: 85, kind: 'jasmine' },
  { id: 10, left: '39%', size: 14, delay: 1.9, duration: 13.1, driftX: -25, rotateStart: 170, kind: 'pink' },
  { id: 11, left: '43%', size: 17, delay: 4.0, duration: 12.6, driftX: 21, rotateStart: 35, kind: 'jasmine' },
  { id: 12, left: '47%', size: 19, delay: 0.5, duration: 14.2, driftX: -20, rotateStart: 120, kind: 'pink' },
  { id: 13, left: '51%', size: 16, delay: 3.2, duration: 11.5, driftX: 24, rotateStart: 65, kind: 'jasmine' },
  { id: 14, left: '55%', size: 15, delay: 5.7, duration: 12.9, driftX: -19, rotateStart: 200, kind: 'pink' },
  { id: 15, left: '59%', size: 18, delay: 2.3, duration: 13.6, driftX: 22, rotateStart: 45, kind: 'jasmine' },
  { id: 16, left: '63%', size: 14, delay: 4.9, duration: 12.2, driftX: -24, rotateStart: 130, kind: 'pink' },
  { id: 17, left: '67%', size: 17, delay: 1.1, duration: 13.8, driftX: 20, rotateStart: 95, kind: 'jasmine' },
  { id: 18, left: '71%', size: 20, delay: 3.9, duration: 11.9, driftX: -18, rotateStart: 155, kind: 'pink' },
  { id: 19, left: '75%', size: 15, delay: 0.3, duration: 12.7, driftX: 26, rotateStart: 20, kind: 'jasmine' },
  { id: 20, left: '79%', size: 18, delay: 5.4, duration: 13.4, driftX: -21, rotateStart: 105, kind: 'pink' },
  { id: 21, left: '83%', size: 16, delay: 2.5, duration: 12.1, driftX: 22, rotateStart: 185, kind: 'jasmine' },
  { id: 22, left: '87%', size: 17, delay: 4.6, duration: 14.3, driftX: -25, rotateStart: 50, kind: 'pink' },
  { id: 23, left: '91%', size: 15, delay: 1.7, duration: 11.7, driftX: 19, rotateStart: 140, kind: 'jasmine' },
  { id: 24, left: '95%', size: 19, delay: 3.4, duration: 13.0, driftX: -23, rotateStart: 75, kind: 'pink' },
  { id: 25, left: '13%', size: 13, delay: 6.8, duration: 13.3, driftX: 17, rotateStart: 210, kind: 'jasmine' },
  { id: 26, left: '37%', size: 16, delay: 7.2, duration: 12.5, driftX: -19, rotateStart: 10, kind: 'jasmine' },
  { id: 27, left: '61%', size: 15, delay: 6.5, duration: 14.1, driftX: 23, rotateStart: 160, kind: 'pink' },
  { id: 28, left: '85%', size: 14, delay: 7.6, duration: 12.9, driftX: -17, rotateStart: 80, kind: 'jasmine' },
];

const JasmineBlossom: React.FC<{ size?: number; className?: string }> = ({
  size = 44,
  className = '',
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    aria-hidden="true"
    className={className}
  >
    {[0, 60, 120, 180, 240, 300].map((angle) => (
      <ellipse
        key={angle}
        cx="32"
        cy="17"
        rx="7.5"
        ry="13"
        fill="#FBF8F3"
        fillOpacity="0.92"
        transform={`rotate(${angle} 32 32)`}
      />
    ))}
    <circle cx="32" cy="32" r="5.5" fill="#E7CFA3" />
    <circle cx="32" cy="32" r="2.6" fill="#C9A263" />
  </svg>
);

const PinkFlowerBlossom: React.FC<{ size?: number; className?: string }> = ({
  size = 52,
  className = '',
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    aria-hidden="true"
    className={className}
  >
    {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
      <ellipse
        key={`o-${angle}`}
        cx="32"
        cy="16"
        rx="8.5"
        ry="14"
        fill="#E5A5B2"
        fillOpacity="0.78"
        transform={`rotate(${angle} 32 32)`}
      />
    ))}
    {[22, 94, 166, 238, 310].map((angle) => (
      <ellipse
        key={`i-${angle}`}
        cx="32"
        cy="21"
        rx="6.2"
        ry="10"
        fill="#F3CCD4"
        fillOpacity="0.9"
        transform={`rotate(${angle} 32 32)`}
      />
    ))}
    <circle cx="32" cy="32" r="5" fill="#D8B685" />
    <circle cx="32" cy="32" r="2.2" fill="#A97F4B" />
  </svg>
);

/**
 * Subtle animated white jasmine (mogra) and soft dusty-pink floral header backdrop.
 */
export const FloralBackdrop: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 h-[440px] overflow-hidden"
    >
      {/* Soft warm blush + champagne ambient glow */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 55% 65% at 15% 22%, rgba(229,165,178,0.13) 0%, rgba(23,22,20,0) 70%), radial-gradient(ellipse 55% 65% at 85% 22%, rgba(216,193,160,0.14) 0%, rgba(23,22,20,0) 70%)',
        }}
      />

      {/* Left botanical corner garland (gently swaying) */}
      <motion.div
        animate={{ rotate: [-1.8, 1.8, -1.8], y: [0, 4, 0] }}
        transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
        style={{ transformOrigin: 'top left' }}
        className="absolute -left-4 top-2 opacity-80 sm:left-2 md:left-8 md:top-6"
      >
        <svg width="210" height="170" viewBox="0 0 210 170" fill="none" className="opacity-65">
          <path d="M-8 10 C 48 16, 88 52, 134 112" stroke="#9AA38C" strokeWidth="1.2" strokeOpacity="0.65" />
          <path d="M12 6 C 58 26, 118 32, 186 24" stroke="#B69A72" strokeWidth="0.9" strokeOpacity="0.55" />
          <ellipse cx="44" cy="48" rx="14" ry="6" fill="#7D8C71" fillOpacity="0.42" transform="rotate(-35 44 48)" />
          <ellipse cx="94" cy="24" rx="15" ry="6" fill="#7D8C71" fillOpacity="0.38" transform="rotate(14 94 24)" />
          <ellipse cx="102" cy="78" rx="13" ry="5.5" fill="#7D8C71" fillOpacity="0.34" transform="rotate(-48 102 78)" />
        </svg>
        <PinkFlowerBlossom size={60} className="absolute left-6 top-6 drop-shadow-[0_4px_14px_rgba(229,165,178,0.28)]" />
        <JasmineBlossom size={46} className="absolute left-24 top-2 drop-shadow-[0_4px_12px_rgba(251,248,243,0.22)]" />
        <JasmineBlossom size={40} className="absolute left-16 top-20 drop-shadow-[0_4px_12px_rgba(251,248,243,0.2)]" />
        <PinkFlowerBlossom size={38} className="absolute left-36 top-12 opacity-85" />
        <JasmineBlossom size={32} className="absolute left-2 top-28 opacity-85" />
        <PinkFlowerBlossom size={30} className="absolute left-30 top-24 opacity-75" />
        <JasmineBlossom size={28} className="absolute left-44 top-4 opacity-80" />
      </motion.div>

      {/* Right botanical corner garland (mirror, gently swaying) */}
      <motion.div
        animate={{ rotate: [1.8, -1.8, 1.8], y: [0, 5, 0] }}
        transition={{ duration: 10.5, repeat: Infinity, ease: 'easeInOut' }}
        style={{ transformOrigin: 'top right' }}
        className="absolute -right-4 top-2 opacity-80 sm:right-2 md:right-8 md:top-6"
      >
        <svg width="210" height="170" viewBox="0 0 210 170" fill="none" className="opacity-65 -scale-x-100">
          <path d="M-8 10 C 48 16, 88 52, 134 112" stroke="#9AA38C" strokeWidth="1.2" strokeOpacity="0.65" />
          <path d="M12 6 C 58 26, 118 32, 186 24" stroke="#B69A72" strokeWidth="0.9" strokeOpacity="0.55" />
          <ellipse cx="44" cy="48" rx="14" ry="6" fill="#7D8C71" fillOpacity="0.42" transform="rotate(-35 44 48)" />
          <ellipse cx="94" cy="24" rx="15" ry="6" fill="#7D8C71" fillOpacity="0.38" transform="rotate(14 94 24)" />
          <ellipse cx="102" cy="78" rx="13" ry="5.5" fill="#7D8C71" fillOpacity="0.34" transform="rotate(-48 102 78)" />
        </svg>
        <PinkFlowerBlossom size={60} className="absolute right-6 top-6 drop-shadow-[0_4px_14px_rgba(229,165,178,0.28)]" />
        <JasmineBlossom size={46} className="absolute right-24 top-2 drop-shadow-[0_4px_12px_rgba(251,248,243,0.22)]" />
        <JasmineBlossom size={40} className="absolute right-16 top-20 drop-shadow-[0_4px_12px_rgba(251,248,243,0.2)]" />
        <PinkFlowerBlossom size={38} className="absolute right-36 top-12 opacity-85" />
        <JasmineBlossom size={32} className="absolute right-2 top-28 opacity-85" />
        <PinkFlowerBlossom size={30} className="absolute right-30 top-24 opacity-75" />
        <JasmineBlossom size={28} className="absolute right-44 top-4 opacity-80" />
      </motion.div>

      {/* Gently drifting floating jasmine & pink petals */}
      {FLOATING_PETALS.map((petal) => (
        <motion.div
          key={petal.id}
          initial={{ y: -30, x: 0, rotate: petal.rotateStart, opacity: 0 }}
          animate={{
            y: [0, 210, 420],
            x: [0, petal.driftX, -petal.driftX * 0.5],
            rotate: [petal.rotateStart, petal.rotateStart + 140, petal.rotateStart + 280],
            opacity: [0, 0.78, 0],
          }}
          transition={{
            duration: petal.duration,
            delay: petal.delay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          style={{ left: petal.left, top: 0 }}
          className="absolute will-change-transform"
        >
          {petal.kind === 'jasmine' ? (
            <JasmineBlossom size={petal.size} />
          ) : (
            <PinkFlowerBlossom size={petal.size} />
          )}
        </motion.div>
      ))}
    </div>
  );
};
