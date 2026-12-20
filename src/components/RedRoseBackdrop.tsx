import React from 'react';
import { motion } from 'framer-motion';

interface RosePetalSpec {
  id: number;
  left: string;
  size: number;
  delay: number;
  duration: number;
  driftX: number;
  rotateStart: number;
}

const FLOATING_ROSE_PETALS: RosePetalSpec[] = [
  { id: 1, left: '4%', size: 18, delay: 0.0, duration: 10.5, driftX: 28, rotateStart: 15 },
  { id: 2, left: '10%', size: 15, delay: 1.8, duration: 12.2, driftX: -24, rotateStart: 60 },
  { id: 3, left: '16%', size: 20, delay: 3.4, duration: 11.4, driftX: 20, rotateStart: 120 },
  { id: 4, left: '22%', size: 14, delay: 0.9, duration: 13.0, driftX: -22, rotateStart: 35 },
  { id: 5, left: '28%', size: 19, delay: 2.6, duration: 11.8, driftX: 26, rotateStart: 90 },
  { id: 6, left: '34%', size: 16, delay: 4.5, duration: 12.6, driftX: -18, rotateStart: 150 },
  { id: 7, left: '41%', size: 15, delay: 1.2, duration: 13.4, driftX: 22, rotateStart: 20 },
  { id: 8, left: '47%', size: 18, delay: 3.8, duration: 11.2, driftX: -25, rotateStart: 75 },
  { id: 9, left: '53%', size: 14, delay: 5.1, duration: 12.9, driftX: 19, rotateStart: 180 },
  { id: 10, left: '59%', size: 20, delay: 0.4, duration: 11.9, driftX: -21, rotateStart: 45 },
  { id: 11, left: '65%', size: 16, delay: 2.9, duration: 13.1, driftX: 24, rotateStart: 110 },
  { id: 12, left: '71%', size: 18, delay: 4.2, duration: 11.6, driftX: -20, rotateStart: 160 },
  { id: 13, left: '77%', size: 15, delay: 1.6, duration: 12.5, driftX: 22, rotateStart: 30 },
  { id: 14, left: '83%', size: 19, delay: 3.1, duration: 13.6, driftX: -26, rotateStart: 95 },
  { id: 15, left: '89%', size: 16, delay: 5.4, duration: 11.7, driftX: 20, rotateStart: 140 },
  { id: 16, left: '94%', size: 18, delay: 2.0, duration: 12.4, driftX: -22, rotateStart: 55 },
  { id: 17, left: '19%', size: 13, delay: 6.2, duration: 12.8, driftX: 18, rotateStart: 200 },
  { id: 18, left: '44%', size: 14, delay: 6.7, duration: 13.2, driftX: -17, rotateStart: 15 },
  { id: 19, left: '68%', size: 15, delay: 5.9, duration: 12.1, driftX: 21, rotateStart: 85 },
  { id: 20, left: '86%', size: 13, delay: 7.1, duration: 13.3, driftX: -19, rotateStart: 130 },
];

const RedRoseBlossom: React.FC<{ size?: number; className?: string }> = ({
  size = 64,
  className = '',
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 80 80"
    fill="none"
    aria-hidden="true"
    className={className}
  >
    {/* Outer deep burgundy velvet petals */}
    {[0, 72, 144, 216, 288].map((angle) => (
      <ellipse
        key={`o-${angle}`}
        cx="40"
        cy="20"
        rx="15"
        ry="18"
        fill="#6B1220"
        fillOpacity="0.92"
        transform={`rotate(${angle} 40 40)`}
      />
    ))}
    {/* Mid crimson petals */}
    {[36, 108, 180, 252, 324].map((angle) => (
      <ellipse
        key={`m-${angle}`}
        cx="40"
        cy="26"
        rx="12.5"
        ry="15"
        fill="#9E1F34"
        fillOpacity="0.94"
        transform={`rotate(${angle} 40 40)`}
      />
    ))}
    {/* Inner luminous ruby petals */}
    {[18, 90, 162, 234, 306].map((angle) => (
      <ellipse
        key={`i-${angle}`}
        cx="40"
        cy="31"
        rx="9"
        ry="11"
        fill="#C6374B"
        fillOpacity="0.95"
        transform={`rotate(${angle} 40 40)`}
      />
    ))}
    {/* Soft spiral core */}
    <circle cx="40" cy="40" r="8" fill="#821426" />
    <path
      d="M40 35 C 44 35, 45 41, 41 43 C 37 45, 34 40, 38 37"
      stroke="#E67A89"
      strokeWidth="1.2"
      strokeLinecap="round"
      strokeOpacity="0.7"
    />
  </svg>
);

const RosePetal: React.FC<{ size?: number }> = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path
      d="M12 2 C 17 5, 20 11, 17 17 C 14 21, 9 21, 6 17 C 3 12, 7 5, 12 2 Z"
      fill="#A82036"
      fillOpacity="0.82"
    />
    <path
      d="M12 4 C 15 7, 16 12, 13 17"
      stroke="#D96B7C"
      strokeWidth="0.6"
      strokeOpacity="0.5"
    />
  </svg>
);

/**
 * Velvety animated red roses backdrop for the Featured Moments header band.
 */
export const RedRoseBackdrop: React.FC = () => {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Rich obsidian + warm crimson & champagne radial atmosphere */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 60% 75% at 15% 30%, rgba(158,31,52,0.24) 0%, rgba(16,16,15,0) 70%), radial-gradient(ellipse 55% 70% at 88% 35%, rgba(138,24,42,0.22) 0%, rgba(16,16,15,0) 70%), radial-gradient(ellipse 50% 45% at 50% 85%, rgba(216,193,160,0.12) 0%, rgba(16,16,15,0) 72%)',
        }}
      />

      {/* Delicate antique-gold geometric corner filigree lines */}
      <svg
        viewBox="0 0 1200 420"
        fill="none"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full opacity-35"
      >
        <path
          d="M-20 340 C 260 120, 680 420, 1220 90"
          stroke="#D8C1A0"
          strokeWidth="0.8"
          className="svg-curve-flow"
        />
        <path
          d="M-20 110 C 380 390, 820 40, 1220 310"
          stroke="#B84B5C"
          strokeWidth="0.7"
          className="svg-curve-flow"
        />
      </svg>

      {/* Left swaying red rose bouquet */}
      <motion.div
        animate={{ rotate: [-1.8, 1.8, -1.8], y: [0, 4, 0] }}
        transition={{ duration: 9.5, repeat: Infinity, ease: 'easeInOut' }}
        style={{ transformOrigin: 'top left' }}
        className="absolute -left-6 -top-4 sm:left-0 md:left-4"
      >
        <svg width="240" height="200" viewBox="0 0 240 200" fill="none" className="opacity-75">
          <path d="M0 10 C 56 32, 118 82, 168 156" stroke="#3E4E39" strokeWidth="1.8" />
          <path d="M18 0 C 78 24, 146 28, 214 14" stroke="#B69A72" strokeWidth="0.9" strokeOpacity="0.6" />
          <ellipse cx="48" cy="70" rx="22" ry="9" fill="#2F402C" fillOpacity="0.85" transform="rotate(-38 48 70)" />
          <ellipse cx="96" cy="40" rx="20" ry="8" fill="#3B4E37" fillOpacity="0.8" transform="rotate(14 96 40)" />
          <ellipse cx="122" cy="108" rx="18" ry="7.5" fill="#2F402C" fillOpacity="0.75" transform="rotate(-48 122 108)" />
        </svg>
        <RedRoseBlossom size={52} className="absolute left-5 top-5 drop-shadow-[0_8px_18px_rgba(107,18,32,0.5)]" />
        <RedRoseBlossom size={38} className="absolute left-20 top-2 drop-shadow-[0_6px_14px_rgba(107,18,32,0.42)]" />
        <RedRoseBlossom size={32} className="absolute left-14 top-16 drop-shadow-[0_6px_14px_rgba(107,18,32,0.42)]" />
        <RedRoseBlossom size={28} className="absolute left-28 top-11 opacity-85" />
      </motion.div>

      {/* Right swaying red rose bouquet (mirror) */}
      <motion.div
        animate={{ rotate: [1.8, -1.8, 1.8], y: [0, 5, 0] }}
        transition={{ duration: 10.5, repeat: Infinity, ease: 'easeInOut' }}
        style={{ transformOrigin: 'top right' }}
        className="absolute -right-6 -top-4 sm:right-0 md:right-4"
      >
        <svg width="240" height="200" viewBox="0 0 240 200" fill="none" className="-scale-x-100 opacity-75">
          <path d="M0 10 C 56 32, 118 82, 168 156" stroke="#3E4E39" strokeWidth="1.8" />
          <path d="M18 0 C 78 24, 146 28, 214 14" stroke="#B69A72" strokeWidth="0.9" strokeOpacity="0.6" />
          <ellipse cx="48" cy="70" rx="22" ry="9" fill="#2F402C" fillOpacity="0.85" transform="rotate(-38 48 70)" />
          <ellipse cx="96" cy="40" rx="20" ry="8" fill="#3B4E37" fillOpacity="0.8" transform="rotate(14 96 40)" />
          <ellipse cx="122" cy="108" rx="18" ry="7.5" fill="#2F402C" fillOpacity="0.75" transform="rotate(-48 122 108)" />
        </svg>
        <RedRoseBlossom size={52} className="absolute right-5 top-5 drop-shadow-[0_8px_18px_rgba(107,18,32,0.5)]" />
        <RedRoseBlossom size={38} className="absolute right-20 top-2 drop-shadow-[0_6px_14px_rgba(107,18,32,0.42)]" />
        <RedRoseBlossom size={32} className="absolute right-14 top-16 drop-shadow-[0_6px_14px_rgba(107,18,32,0.42)]" />
        <RedRoseBlossom size={28} className="absolute right-28 top-11 opacity-85" />
      </motion.div>

      {/* Bottom subtle rosebud accents */}
      <motion.div
        animate={{ rotate: [-1.2, 1.2, -1.2] }}
        transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -bottom-4 left-12 hidden opacity-70 sm:block"
      >
        <RedRoseBlossom size={34} />
      </motion.div>
      <motion.div
        animate={{ rotate: [1.2, -1.2, 1.2] }}
        transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -bottom-4 right-12 hidden opacity-70 sm:block"
      >
        <RedRoseBlossom size={34} />
      </motion.div>

      {/* Falling crimson rose petals */}
      {FLOATING_ROSE_PETALS.map((petal) => (
        <motion.div
          key={petal.id}
          initial={{ y: -24, x: 0, rotate: petal.rotateStart, opacity: 0 }}
          animate={{
            y: [0, 110, 220],
            x: [0, petal.driftX, -petal.driftX * 0.5],
            rotate: [petal.rotateStart, petal.rotateStart + 160, petal.rotateStart + 320],
            opacity: [0, 0.85, 0],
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
          <RosePetal size={petal.size} />
        </motion.div>
      ))}
    </div>
  );
};
