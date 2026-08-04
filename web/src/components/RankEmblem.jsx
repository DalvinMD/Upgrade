import React from 'react';
import MonarcaEmblem from './MonarcaEmblem';

/**
 * Renders a rank emblem:
 * - Monarca de las Sombras → animated canvas effect
 * - Other ranks with image → img with vibrant glow filter & scale
 * - Fallback → SVG badge with rank color and symbol
 */
export default function RankEmblem({ rank, size = 64, style = {} }) {
  if (!rank) return null;

  const isMonarca = rank.exclusive || rank.name === 'Monarca de las Sombras';

  if (isMonarca) {
    return (
      <div style={{ width: size, height: size, ...style }}>
        <MonarcaEmblem size={size} />
      </div>
    );
  }

  if (rank.emblem) {
    return (
      <img
        src={`http://localhost:5000${rank.emblem}`}
        alt={rank.name}
        style={{
          width: size,
          height: size,
          objectFit: 'contain',
          filter: `drop-shadow(0 0 10px ${rank.color || '#6366f1'}) drop-shadow(0 0 20px ${rank.color || '#6366f1'}66)`,
          transition: 'transform 0.3s ease, filter 0.3s ease',
          ...style
        }}
        onError={(e) => {
          e.target.style.display = 'none';
          if (e.target.nextSibling) e.target.nextSibling.style.display = 'flex';
        }}
      />
    );
  }

  return <SvgFallbackBadge rank={rank} size={size} style={style} />;
}

function SvgFallbackBadge({ rank, size, style }) {
  const symbol = getRankSymbol(rank.order);
  const color = rank.color || '#6366f1';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      style={{ filter: `drop-shadow(0 0 10px ${color}aa)`, ...style }}
    >
      <defs>
        <radialGradient id={`bg-${rank.order}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={color} stopOpacity="0.4" />
          <stop offset="100%" stopColor={color} stopOpacity="0.08" />
        </radialGradient>
        <filter id={`glow-${rank.order}`}>
          <feGaussianBlur stdDeviation="3" result="coloredBlur" />
          <feMerge><feMergeNode in="coloredBlur" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      {/* Background circle */}
      <circle cx="50" cy="50" r="46" fill={`url(#bg-${rank.order})`} />
      {/* Outer ring */}
      <circle cx="50" cy="50" r="46" fill="none" stroke={color} strokeWidth="3" strokeOpacity="0.8" />
      {/* Inner ring */}
      <circle cx="50" cy="50" r="38" fill="none" stroke={color} strokeWidth="1.5" strokeOpacity="0.5" />
      {/* Symbol */}
      <text
        x="50"
        y="64"
        textAnchor="middle"
        fontSize="38"
        filter={`url(#glow-${rank.order})`}
      >
        {symbol}
      </text>
    </svg>
  );
}

function getRankSymbol(order) {
  const symbols = {
    10: '🛡️',
    9:  '📖',
    8:  '🧭',
    7:  '⚔️',
    6:  '🗡️',
    5:  '🦅',
    4:  '👑',
    3:  '🔥',
    2:  '🐉',
    1:  '⭐',
    0:  '💀'
  };
  return symbols[order] || '🏅';
}
