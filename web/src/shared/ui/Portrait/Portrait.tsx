import { getFrameStyle } from './frameStyle';
import './Portrait.css';

export type PortraitProps = {
  image?: string;
  alt?: string;
  frameId: string;
  frameWidth: number;
  frameRadius: number;
  frameColor: string;
  bgColor: string;
  meta: string;
  nickname?: string;
  slogan?: string;
  showNickname?: boolean;
};

export function Portrait({
  image,
  alt = '',
  frameId,
  frameWidth,
  frameRadius,
  frameColor,
  bgColor,
  meta,
  nickname,
  slogan,
  showNickname = false,
}: PortraitProps) {
  const styles = getFrameStyle({
    frameId,
    frameWidth,
    frameRadius,
    frameColor,
    bgColor,
  });

  return (
    <div className="preview">
      <div className="portrait__frame" data-frame={frameId} style={styles.frame}>
        {image ? (
          <img className="portrait__img" src={image} alt={alt} style={styles.image} />
        ) : null}
      </div>
      {showNickname ? (
        <>
          <p className="portrait__nick preview-nick">{nickname || 'pick a nick'}</p>
          <p className="portrait__slogan">{slogan || '\u00A0'}</p>
        </>
      ) : null}
      {meta ? <p className="portrait__meta preview-meta">{meta}</p> : null}
    </div>
  );
}
