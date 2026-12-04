import type { MotivatorScore } from '@/shared/types';

type Props = {
  motivators: MotivatorScore[];
};

export function Radar({ motivators }: Props) {
  const size = 320;
  const cx = size / 2;
  const cy = size / 2;
  const radius = 110;
  const levels = 4;
  const count = motivators.length;

  if (count < 3) return null;

  const angleStep = (Math.PI * 2) / count;
  const pointsFor = (scale: number) =>
    motivators
      .map((_, index) => {
        const angle = -Math.PI / 2 + index * angleStep;
        const r = radius * scale;
        return `${cx + Math.cos(angle) * r},${cy + Math.sin(angle) * r}`;
      })
      .join(' ');

  const dataPoints = motivators
    .map((item, index) => {
      const angle = -Math.PI / 2 + index * angleStep;
      const r = radius * Math.min(1, Math.max(0, item.probability));
      return `${cx + Math.cos(angle) * r},${cy + Math.sin(angle) * r}`;
    })
    .join(' ');

  return (
    <svg className="chart__radar" viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
      {Array.from({ length: levels }, (_, i) => levels - i).map((level) => (
        <polygon
          key={level}
          points={pointsFor(level / levels)}
          fill={level % 2 === 0 ? 'rgba(170,105,252,0.1)' : 'rgba(123,63,212,0.06)'}
          stroke="rgba(170,105,252,0.4)"
          strokeWidth={1}
        />
      ))}
      {motivators.map((_, index) => {
        const angle = -Math.PI / 2 + index * angleStep;
        return (
          <line
            key={`axis-${index}`}
            x1={cx}
            y1={cy}
            x2={cx + Math.cos(angle) * radius}
            y2={cy + Math.sin(angle) * radius}
            stroke="rgba(255,255,255,0.12)"
            strokeWidth={1}
          />
        );
      })}
      <polygon
        points={dataPoints}
        fill="rgba(170,105,252,0.28)"
        stroke="#aa69fc"
        strokeWidth={2}
      />
      {motivators.map((item, index) => {
        const angle = -Math.PI / 2 + index * angleStep;
        const r = radius * Math.min(1, Math.max(0, item.probability));
        const labelR = radius + 22;
        return (
          <g key={item.id}>
            <circle
              cx={cx + Math.cos(angle) * r}
              cy={cy + Math.sin(angle) * r}
              r={4}
              fill="#c49bff"
            />
            <text
              x={cx + Math.cos(angle) * labelR}
              y={cy + Math.sin(angle) * labelR}
              textAnchor="middle"
              dominantBaseline="middle"
              fill="#c9cad6"
              fontSize={11}
            >
              {item.id.slice(0, 4)}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
