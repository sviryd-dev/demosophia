import { useEffect, useState } from 'react';
import type { Avatar, Frame, ProfileResponse, WeightedLabel } from '@/shared/types';
import { Portrait } from '@/shared/ui/Portrait/Portrait';
import { Radar } from './Radar';
import './ResultSlide.css';

type Props = {
  data: ProfileResponse;
  avatar: Avatar;
  frame: Frame;
  onRestart: () => void;
};

export function ResultSlide({ data, avatar, frame, onRestart }: Props) {
  const [barReady, setBarReady] = useState(false);

  useEffect(() => {
    const id = window.setTimeout(() => setBarReady(true), 220);
    return () => window.clearTimeout(id);
  }, [data]);

  return (
    <div className="result">
      <div className="result__intro">
        <div className="result__intro-row">
          <div className="result__intro-copy">
            <div className="tagline tagline--section">
              <span className="tagline__label">PROFILE</span>
            </div>
            <h1>Profile analysis</h1>
          </div>
          <div className="result__actions">
            <button className="ghost ghost--restart" type="button" onClick={onRestart}>
              Start over
            </button>
          </div>
        </div>
      </div>

      <div className="result__grid">
        <div className="result__side">
          <div className="result__hero panel">
            <div className="result__portrait">
              <Portrait
                image={avatar.image}
                alt={avatar.label}
                frameId={data.input.frameId}
                frameWidth={data.input.frameWidth}
                frameRadius={data.input.frameRadius}
                frameColor={data.input.frameColor}
                bgColor={data.input.bgColor}
                meta=""
              />
            </div>
            <div className="result__identity">
              <h2>{data.input.nickname}</h2>
              {data.input.slogan ? <p className="result__slogan">{data.input.slogan}</p> : null}
              <p className="portrait__meta result__meta">
                {avatar.label} · {frame.label}
              </p>
              {data.profile.archetype ? (
                <p className="result__archetype">{data.profile.archetype}</p>
              ) : null}
              {data.profile.cohortPortrait ? (
                <p className="rationale">{data.profile.cohortPortrait}</p>
              ) : data.profile.rationale ? (
                <p className="rationale">{data.profile.rationale}</p>
              ) : null}
            </div>
          </div>
          <article className="panel panel--stack">
            <h3>Mechanics</h3>
            <WeightedBars items={data.profile.mechanics} barReady={barReady} />
          </article>
          <article className="panel panel--stack">
            <h3>Genres</h3>
            <WeightedBars items={data.profile.genres} barReady={barReady} />
          </article>
          {data.profile.uxRecommendation ? (
            <article className="panel panel--hooks">
              <h3>UX signal</h3>
              <p className="result__ux">{data.profile.uxRecommendation}</p>
            </article>
          ) : null}
          {data.profile.hooks && data.profile.hooks.length > 0 ? (
            <article className="panel panel--hooks">
              <h3>Hooks</h3>
              <ul className="hooks-list">
                {data.profile.hooks.map((text, index) => (
                  <li key={text} style={{ ['--i' as string]: index }}>
                    {text}
                  </li>
                ))}
              </ul>
            </article>
          ) : null}
        </div>

        <article className="panel panel--chart">
          <h3>Motivators</h3>
          <div className="chart">
            <div className="chart__radar-wrap">
              <Radar motivators={data.profile.motivators} />
            </div>
            <WeightedBars
              items={data.profile.motivators.map((item) => ({
                label: item.id,
                probability: item.probability,
              }))}
              barReady={barReady}
            />
          </div>
        </article>
      </div>

      <p className="result__disclaimer">
        Due to security reasons demo personal profile was not created, all temporary data deleted.
      </p>
    </div>
  );
}

function WeightedBars({ items, barReady }: { items: WeightedLabel[]; barReady: boolean }) {
  return (
    <div className="bars">
      {items.map((item, index) => {
        const pct = Math.round(item.probability * 100);
        return (
          <div className="bar" key={`${item.label}-${index}`} style={{ ['--i' as string]: index }}>
            <span className="bar__name">{item.label}</span>
            <div className="bar__track">
              <div
                className="bar__fill"
                style={{
                  width: barReady ? `${pct}%` : '0%',
                  transitionDelay: barReady ? `${index * 90}ms` : '0ms',
                }}
              />
            </div>
            <span className="bar__value">{pct}%</span>
          </div>
        );
      })}
    </div>
  );
}
