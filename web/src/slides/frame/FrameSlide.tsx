import type { Frame } from '@/shared/types';
import { Portrait, type PortraitProps } from '@/shared/ui/Portrait/Portrait';
import { RangeSlider } from '@/shared/ui/RangeSlider/RangeSlider';
import './FrameSlide.css';

type Props = {
  active: boolean;
  frames: Frame[];
  frameId: string;
  frameWidth: number;
  frameRadius: number;
  frameColor: string;
  bgColor: string;
  portrait: PortraitProps;
  onChange: (partial: {
    frameId?: string;
    frameWidth?: number;
    frameRadius?: number;
    frameColor?: string;
    bgColor?: string;
  }) => void;
};

export function FrameSlide({
  active,
  frames,
  frameId,
  frameWidth,
  frameRadius,
  frameColor,
  bgColor,
  portrait,
  onChange,
}: Props) {
  const isSquare = frameId === 'square';

  return (
    <section className={`slide${active ? ' is-active' : ''}`}>
      <div className="slide__stack">
        <div className="slide__controls">
          <div className="field">
            <span className="label">Shape</span>
            <div className="chips chips--frames" role="listbox" aria-label="Frame shape">
              {frames.map((item) => {
                const selected = frameId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`chip${selected ? ' is-active' : ''}`}
                    onClick={() => onChange({ frameId: item.id })}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="range-row">
            <RangeSlider
              label="Thickness"
              min={1}
              max={12}
              value={frameWidth}
              onChange={(value) => onChange({ frameWidth: value })}
            />
            {isSquare ? (
              <RangeSlider
                label="Corners"
                min={0}
                max={40}
                value={frameRadius}
                onChange={(value) => onChange({ frameRadius: value })}
              />
            ) : (
              <div aria-hidden="true" />
            )}
          </div>
          <div className="color-row">
            <label className="color-field">
              <span className="label">Frame color</span>
              <span className="color-field__control">
                <input
                  type="color"
                  value={frameColor}
                  onChange={(event) => onChange({ frameColor: event.target.value.toUpperCase() })}
                />
                <span className="color-field__hex">{frameColor}</span>
              </span>
            </label>
            <label className="color-field">
              <span className="label">Background</span>
              <span className="color-field__control">
                <input
                  type="color"
                  value={bgColor}
                  onChange={(event) => onChange({ bgColor: event.target.value.toUpperCase() })}
                />
                <span className="color-field__hex">{bgColor}</span>
              </span>
            </label>
          </div>
        </div>
        <Portrait {...portrait} />
      </div>
    </section>
  );
}
