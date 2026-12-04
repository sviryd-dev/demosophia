import { Portrait, type PortraitProps } from '@/shared/ui/Portrait/Portrait';
import './NickSlide.css';

type Props = {
  active: boolean;
  nickname: string;
  slogan: string;
  status: string;
  statusError: boolean;
  portrait: PortraitProps;
  onChangeNickname: (value: string) => void;
  onChangeSlogan: (value: string) => void;
};

export function NickSlide({
  active,
  nickname,
  slogan,
  status,
  statusError,
  portrait,
  onChangeNickname,
  onChangeSlogan,
}: Props) {
  return (
    <section className={`slide${active ? ' is-active' : ''}`}>
      <div className="slide__stack">
        <div className="slide__controls">
          <label className="nick">
            <span className="label">Nickname</span>
            <input
              maxLength={32}
              placeholder="CyanFox"
              autoComplete="off"
              value={nickname}
              onChange={(event) => onChangeNickname(event.target.value)}
            />
          </label>
          <label className="nick">
            <span className="label">Slogan</span>
            <input
              maxLength={80}
              placeholder="Win the night"
              autoComplete="off"
              value={slogan}
              onChange={(event) => onChangeSlogan(event.target.value)}
            />
          </label>
          <p className={`status${statusError ? ' is-error' : ''}`} aria-live="polite">
            {status}
          </p>
        </div>
        <Portrait {...portrait} nickname={nickname} slogan={slogan} showNickname />
      </div>
    </section>
  );
}
