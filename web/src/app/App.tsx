import { useEffect, useMemo, useRef, useState } from 'react';
import { fetchCatalog, submitProfile } from '@/shared/api';
import type { AvatarGender, CatalogResponse, ProfileResponse, WizardState } from '@/shared/types';
import { StepNav } from '@/shared/ui/StepNav/StepNav';
import { AvatarSlide } from '@/slides/avatar/AvatarSlide';
import { FrameSlide } from '@/slides/frame/FrameSlide';
import { GeneratingSlide } from '@/slides/generating/GeneratingSlide';
import { NickSlide } from '@/slides/nick/NickSlide';
import { ResultSlide } from '@/slides/result/ResultSlide';
import { STEPS } from './steps';

const INITIAL: WizardState = {
  step: 0,
  avatarGender: 'm',
  avatarId: 'm01',
  avatarIdByGender: { m: 'm01', w: '' },
  frameId: 'square',
  frameWidth: 3,
  frameRadius: 12,
  frameColor: '#AA69FC',
  bgColor: '#000510',
  nickname: '',
  slogan: '',
};

export function App() {
  const [catalog, setCatalog] = useState<CatalogResponse | null>(null);
  const [state, setState] = useState<WizardState>(INITIAL);
  const [status, setStatus] = useState('');
  const [statusError, setStatusError] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<ProfileResponse | null>(null);
  const [viewportWidth, setViewportWidth] = useState(0);
  const viewportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    fetchCatalog()
      .then((data) => {
        if (cancelled) return;
        setCatalog(data);
        const firstMale = data.avatars.find((item) => item.id.startsWith('m'));
        const firstFemale = data.avatars.find((item) => item.id.startsWith('w'));
        setState((prev) => ({
          ...prev,
          avatarGender: 'm',
          avatarId: firstMale?.id || prev.avatarId,
          avatarIdByGender: {
            m: firstMale?.id || prev.avatarIdByGender.m,
            w: firstFemale?.id || prev.avatarIdByGender.w,
          },
          frameId: data.defaults.frameId || prev.frameId,
          frameWidth: data.defaults.frameWidth ?? prev.frameWidth,
          frameRadius: data.defaults.frameRadius ?? prev.frameRadius,
          frameColor: (data.defaults.frameColor || prev.frameColor).toUpperCase(),
          bgColor: (data.defaults.bgColor || prev.bgColor).toUpperCase(),
        }));
      })
      .catch(() => {
        if (!cancelled) {
          setStatus('Failed to load catalog');
          setStatusError(true);
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const update = () => {
      setViewportWidth(viewportRef.current?.clientWidth || 0);
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, [catalog]);

  const avatar = useMemo(
    () => catalog?.avatars.find((item) => item.id === state.avatarId),
    [catalog, state.avatarId]
  );
  const genderAvatars = useMemo(() => {
    if (!catalog || !state.avatarGender) return [];
    return catalog.avatars.filter((item) => item.id.startsWith(state.avatarGender!));
  }, [catalog, state.avatarGender]);
  const frame = useMemo(
    () => catalog?.frames.find((item) => item.id === state.frameId),
    [catalog, state.frameId]
  );

  const stepMeta = STEPS[state.step];
  const nickname = state.nickname.trim();
  const slogan = state.slogan.trim();
  const canNext =
    state.step < 3 &&
    !submitting &&
    !(state.step === 0 && !avatar) &&
    !(state.step === 2 && (!nickname || !slogan)) &&
    Boolean(catalog);

  function patch(partial: Partial<WizardState>) {
    setState((prev) => ({ ...prev, ...partial }));
  }

  function goTo(step: number) {
    setStatus('');
    setStatusError(false);
    patch({ step });
  }

  async function onNext() {
    if (state.step === 0 || state.step === 1) {
      goTo(state.step + 1);
      return;
    }
    if (state.step === 2) {
      await onSubmit();
      return;
    }
    goTo(0);
  }

  async function onSubmit() {
    if (!nickname || !slogan || submitting) return;
    setSubmitting(true);
    setStatus('');
    setStatusError(false);
    try {
      const data = await submitProfile({
        avatarId: state.avatarId,
        frameId: state.frameId,
        frameWidth: Math.round(state.frameWidth),
        frameRadius: Math.round(state.frameRadius),
        frameColor: state.frameColor,
        bgColor: state.bgColor,
        nickname,
        slogan,
      });
      setResult(data);
      goTo(3);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Network or worker unavailable');
      setStatusError(true);
    } finally {
      setSubmitting(false);
    }
  }

  function onRestart() {
    setResult(null);
    const firstMale = catalog?.avatars.find((item) => item.id.startsWith('m'));
    const firstFemale = catalog?.avatars.find((item) => item.id.startsWith('w'));
    const maleId = firstMale?.id || INITIAL.avatarId;
    setState({
      ...INITIAL,
      avatarGender: 'm',
      avatarId: maleId,
      avatarIdByGender: {
        m: maleId,
        w: firstFemale?.id || '',
      },
      frameId: catalog?.defaults.frameId || INITIAL.frameId,
      frameWidth: catalog?.defaults.frameWidth ?? INITIAL.frameWidth,
      frameRadius: catalog?.defaults.frameRadius ?? INITIAL.frameRadius,
      frameColor: (catalog?.defaults.frameColor || INITIAL.frameColor).toUpperCase(),
      bgColor: (catalog?.defaults.bgColor || INITIAL.bgColor).toUpperCase(),
    });
  }

  function selectGender(avatarGender: AvatarGender) {
    setState((prev) => {
      const remembered = prev.avatarIdByGender[avatarGender];
      const fallback =
        catalog?.avatars.find((item) => item.id.startsWith(avatarGender))?.id || '';
      const avatarId = remembered || fallback;
      return {
        ...prev,
        avatarGender,
        avatarId,
        avatarIdByGender: {
          ...prev.avatarIdByGender,
          [avatarGender]: avatarId,
        },
      };
    });
  }

  function selectAvatar(avatarId: string) {
    setState((prev) => {
      const gender = prev.avatarGender ?? (avatarId.startsWith('w') ? 'w' : 'm');
      return {
        ...prev,
        avatarId,
        avatarIdByGender: {
          ...prev.avatarIdByGender,
          [gender]: avatarId,
        },
      };
    });
  }

  const showResult = state.step === 3 && result && avatar && frame;
  const portraitProps = frame
    ? {
        image: avatar?.image,
        alt: avatar?.label ?? '',
        frameId: state.frameId,
        frameWidth: state.frameWidth,
        frameRadius: state.frameRadius,
        frameColor: state.frameColor,
        bgColor: state.bgColor,
        meta: '',
      }
    : null;

  return (
    <>
      <header className="top">
        <img className="logo" src="/icons/sophia-logo.svg" alt="SOPHIA" width={140} height={59} />
        <div className="tagline">
          <span className="tagline__label">PROFILE DEMO</span>
        </div>
      </header>

      <main
        className={`shell${showResult || submitting ? ' shell--result' : ''}`}
        aria-live="polite"
      >
        {!catalog || !frame || !portraitProps ? (
          <div className="panel-card">
            <p className={statusError ? 'status is-error' : 'status'}>
              {status || 'Loading…'}
            </p>
          </div>
        ) : submitting && avatar ? (
          <GeneratingSlide
            image={avatar.image}
            alt={avatar.label}
            frameId={portraitProps.frameId}
            frameWidth={portraitProps.frameWidth}
            frameRadius={portraitProps.frameRadius}
            frameColor={portraitProps.frameColor}
            bgColor={portraitProps.bgColor}
            nickname={nickname}
            slogan={slogan}
          />
        ) : showResult && avatar ? (
          <ResultSlide data={result} avatar={avatar} frame={frame} onRestart={onRestart} />
        ) : (
          <div className="panel-card">
            <div className="panel-card__head">
              <div className="tagline tagline--section">
                {stepMeta.index ? (
                  <>
                    <span className="tagline__index">{stepMeta.index}</span>
                    <span className="tagline__rule" />
                  </>
                ) : null}
                <span className="tagline__label">{stepMeta.label}</span>
              </div>
              <h1>{stepMeta.title}</h1>
            </div>

            <div className="slider__viewport" ref={viewportRef}>
              <div
                className="slider__track"
                style={{
                  transform: `translate3d(${-state.step * viewportWidth}px, 0, 0)`,
                }}
              >
                <AvatarSlide
                  active={state.step === 0}
                  avatarGender={state.avatarGender}
                  avatarId={state.avatarId}
                  genderAvatars={genderAvatars}
                  portrait={portraitProps}
                  onSelectGender={selectGender}
                  onSelectAvatar={selectAvatar}
                />
                <FrameSlide
                  active={state.step === 1}
                  frames={catalog.frames}
                  frameId={state.frameId}
                  frameWidth={state.frameWidth}
                  frameRadius={state.frameRadius}
                  frameColor={state.frameColor}
                  bgColor={state.bgColor}
                  portrait={portraitProps}
                  onChange={patch}
                />
                <NickSlide
                  active={state.step === 2}
                  nickname={state.nickname}
                  slogan={state.slogan}
                  status={status}
                  statusError={statusError}
                  portrait={portraitProps}
                  onChangeNickname={(value) => patch({ nickname: value })}
                  onChangeSlogan={(value) => patch({ slogan: value })}
                />
              </div>
            </div>

            <StepNav
              canPrev={state.step > 0}
              canNext={canNext}
              nextLabel={state.step === 2 ? 'Get profile' : 'Next'}
              onPrev={() => goTo(state.step - 1)}
              onNext={() => void onNext()}
            />
          </div>
        )}
      </main>
    </>
  );
}
