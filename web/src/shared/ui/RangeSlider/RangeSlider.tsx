import { useCallback, useRef, type KeyboardEvent, type PointerEvent } from 'react';
import './RangeSlider.css';

type Props = {
  label: string;
  min: number;
  max: number;
  value: number;
  onChange: (value: number) => void;
};

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export function RangeSlider({ label, min, max, value, onChange }: Props) {
  const trackRef = useRef<HTMLDivElement>(null);
  const progress = max === min ? 0 : ((value - min) / (max - min)) * 100;

  const setFromClientX = useCallback(
    (clientX: number) => {
      const track = trackRef.current;
      if (!track) return;
      const rect = track.getBoundingClientRect();
      if (rect.width <= 0) return;
      const ratio = clamp((clientX - rect.left) / rect.width, 0, 1);
      onChange(min + ratio * (max - min));
    },
    [max, min, onChange]
  );

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    setFromClientX(event.clientX);
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    setFromClientX(event.clientX);
  };

  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const delta = (max - min) / 100;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
      event.preventDefault();
      onChange(clamp(value - delta, min, max));
    }
    if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
      event.preventDefault();
      onChange(clamp(value + delta, min, max));
    }
    if (event.key === 'Home') {
      event.preventDefault();
      onChange(min);
    }
    if (event.key === 'End') {
      event.preventDefault();
      onChange(max);
    }
  };

  return (
    <div className="range-field">
      <span className="label">{label}</span>
      <div
        ref={trackRef}
        className="range"
        style={{ ['--progress' as string]: `${progress}%` }}
        role="slider"
        tabIndex={0}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        aria-label={label}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onKeyDown={onKeyDown}
      >
        <span className="range__fill" />
        <span className="range__thumb" style={{ left: `${progress}%` }} />
      </div>
    </div>
  );
}
