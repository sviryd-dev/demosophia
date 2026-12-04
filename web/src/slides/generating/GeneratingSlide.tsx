import { useEffect, useState } from 'react';
import { Portrait } from '@/shared/ui/Portrait/Portrait';
import './GeneratingSlide.css';

const PHRASES = [
  'Reading the look…',
  'Building motivators…',
  'Picking mechanics…',
  'Shaping the profile…',
];

type Props = {
  image: string;
  alt: string;
  frameId: string;
  frameWidth: number;
  frameRadius: number;
  frameColor: string;
  bgColor: string;
  nickname: string;
  slogan?: string;
};

export function GeneratingSlide({
  image,
  alt,
  frameId,
  frameWidth,
  frameRadius,
  frameColor,
  bgColor,
  nickname,
  slogan,
}: Props) {
  const [phraseIndex, setPhraseIndex] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setPhraseIndex((prev) => (prev + 1) % PHRASES.length);
    }, 1600);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="generating" role="status" aria-live="polite">
      <div className="generating__orb" aria-hidden="true" />
      <div className="generating__card">
        <div className="tagline tagline--section">
          <span className="tagline__label">SOPHIA</span>
        </div>
        <h1>Generating profile</h1>
        <p className="lede generating__phrase" key={phraseIndex}>
          {PHRASES[phraseIndex]}
        </p>
        <div className="generating__portrait">
          <Portrait
            image={image}
            alt={alt}
            frameId={frameId}
            frameWidth={frameWidth}
            frameRadius={frameRadius}
            frameColor={frameColor}
            bgColor={bgColor}
            meta=""
            nickname={nickname}
            slogan={slogan}
            showNickname
          />
        </div>
        <div className="generating__track" aria-hidden="true">
          <span className="generating__fill" />
        </div>
      </div>
    </div>
  );
}
