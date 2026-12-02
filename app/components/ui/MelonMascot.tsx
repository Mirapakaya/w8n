import React from 'react';

export type MascotEmotion = 'smile' | 'think' | 'question' | 'fast' | 'error';

interface MelonMascotProps {
  emotion?: MascotEmotion;
  size?: number;
  className?: string;
}

/**
 * Exact Cobalt Meowbalt mascot rendering the authentic /meowbalt/{emotion}.png assets
 * from imputnet/cobalt.
 */
export const MelonMascot: React.FC<MelonMascotProps> = ({
  emotion = 'smile',
  size,
  className = '',
}) => {
  return (
    <img
      className={`meowbalt ${emotion} loaded ${className}`}
      src={`/meowbalt/${emotion}.png`}
      height={size || 152}
      style={size ? { height: `${size}px` } : undefined}
      alt="meowbalt"
      aria-hidden="true"
    />
  );
};

export default MelonMascot;
