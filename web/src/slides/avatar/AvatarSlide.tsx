import type { Avatar, AvatarGender } from '@/shared/types';
import { Portrait, type PortraitProps } from '@/shared/ui/Portrait/Portrait';
import { AvatarCarousel } from './AvatarCarousel';
import './AvatarSlide.css';

type Props = {
  active: boolean;
  avatarGender: AvatarGender | null;
  avatarId: string;
  genderAvatars: Avatar[];
  portrait: PortraitProps;
  onSelectGender: (gender: AvatarGender) => void;
  onSelectAvatar: (id: string) => void;
};

export function AvatarSlide({
  active,
  avatarGender,
  avatarId,
  genderAvatars,
  portrait,
  onSelectGender,
  onSelectAvatar,
}: Props) {
  const gender = avatarGender ?? 'm';

  return (
    <section className={`slide${active ? ' is-active' : ''}`}>
      <div className="slide__stack">
        <div className="slide__controls">
          <div
            className={`gender-switch gender-switch--${gender}`}
            role="listbox"
            aria-label="Gender"
          >
            <span className="gender-switch__thumb" aria-hidden="true" />
            <button
              type="button"
              className={`gender-switch__option${gender === 'm' ? ' is-active' : ''}`}
              role="option"
              aria-selected={gender === 'm'}
              onClick={() => onSelectGender('m')}
            >
              <svg className="gender-switch__icon" viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="10" cy="14" r="5.25" fill="none" stroke="currentColor" strokeWidth="1.8" />
                <path
                  d="M14.2 9.8 20 4M20 4h-5.2M20 4v5.2"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              Male
            </button>
            <button
              type="button"
              className={`gender-switch__option${gender === 'w' ? ' is-active' : ''}`}
              role="option"
              aria-selected={gender === 'w'}
              onClick={() => onSelectGender('w')}
            >
              <svg className="gender-switch__icon" viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="12" cy="9" r="5.25" fill="none" stroke="currentColor" strokeWidth="1.8" />
                <path
                  d="M12 14.25V21M9.2 18.2h5.6"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              </svg>
              Female
            </button>
          </div>
          {avatarGender ? (
            <div className={`avatar-sliders avatar-sliders--${avatarGender}`}>
              <AvatarCarousel
                label={avatarGender === 'm' ? 'Male' : 'Female'}
                items={genderAvatars}
                selectedId={avatarId}
                onSelect={onSelectAvatar}
              />
            </div>
          ) : null}
        </div>
        <Portrait {...portrait} />
      </div>
    </section>
  );
}
