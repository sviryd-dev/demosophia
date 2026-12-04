import type { CSSProperties } from 'react';

export type FrameStyleInput = {
  frameId: string;
  frameWidth: number;
  frameRadius: number;
  frameColor: string;
  bgColor: string;
};

export type FrameStyleResult = {
  frame: CSSProperties;
  image: CSSProperties;
};

export function getFrameStyle(input: FrameStyleInput): FrameStyleResult {
  const { frameId, frameWidth, frameRadius, frameColor, bgColor } = input;

  if (frameId === 'square') {
    return {
      frame: {
        border: `${frameWidth}px solid ${frameColor}`,
        borderRadius: `${frameRadius}%`,
        background: bgColor,
        padding: 0,
        clipPath: 'none',
      },
      image: {
        background: 'transparent',
        clipPath: 'none',
      },
    };
  }

  if (frameId === 'circle') {
    return {
      frame: {
        border: `${frameWidth}px solid ${frameColor}`,
        borderRadius: '50%',
        background: bgColor,
        padding: 0,
        clipPath: 'none',
      },
      image: {
        background: 'transparent',
        clipPath: 'none',
      },
    };
  }

  if (frameId === 'hex') {
    const clip = 'polygon(50% 0%, 93% 25%, 93% 75%, 50% 100%, 7% 75%, 7% 25%)';
    return {
      frame: {
        border: '0',
        borderRadius: 0,
        padding: `${frameWidth}px`,
        background: frameColor,
        clipPath: clip,
      },
      image: {
        background: bgColor,
        clipPath: clip,
      },
    };
  }

  if (frameId === 'diamond') {
    const clip = 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)';
    return {
      frame: {
        border: '0',
        borderRadius: 0,
        padding: `${frameWidth}px`,
        background: frameColor,
        clipPath: clip,
      },
      image: {
        background: bgColor,
        clipPath: clip,
      },
    };
  }

  return {
    frame: {
      border: `${frameWidth}px solid ${frameColor}`,
      borderRadius: `${frameRadius}%`,
      background: bgColor,
    },
    image: {},
  };
}
