import './StepNav.css';

type Props = {
  canPrev: boolean;
  canNext: boolean;
  nextLabel: string;
  onPrev: () => void;
  onNext: () => void;
};

export function StepNav({ canPrev, canNext, nextLabel, onPrev, onNext }: Props) {
  return (
    <nav className="nav" aria-label="Steps">
      <button
        className="nav__btn"
        type="button"
        aria-label="Back"
        disabled={!canPrev}
        onClick={onPrev}
      >
        <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
          <path
            d="M10 3 5 8l5 5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
      <button
        className="nav__btn"
        type="button"
        aria-label={nextLabel}
        disabled={!canNext}
        onClick={onNext}
      >
        <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
          <path
            d="M6 3l5 5-5 5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
    </nav>
  );
}
