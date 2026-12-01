import React from 'react';
import {
  AbsoluteFill,
  Easing,
  interpolate,
  useCurrentFrame,
} from 'remotion';

// Kurva Alight Motion untuk momentum kamera estafet
const EZ = {
  amTail: Easing.bezier(0.42, 0.0, 0.356, 1.0),
  amMid: Easing.bezier(0.42, 0.0, 0.439, 1.0),
  amOut: Easing.bezier(0.42, 0.0, 0.0, 1.0),
};

// Fungsi aditif kamera estafet (kecepatan tidak pernah jatuh ke nol)
const step = (
  f: number,
  start: number,
  dur: number,
  delta: number,
  easing: (t: number) => number
) =>
  interpolate(f, [start, start + dur], [0, delta], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing,
  });

const CAPTIONS = [
  { start: 0, end: 35, words: ['SISTEM', 'MINAPADI'], active: 1 },
  { start: 35, end: 75, words: ['IKAN', 'DAN', 'PADI'], active: 0 },
  { start: 75, end: 112, words: ['TUMBUH', 'BERSAMA'], active: 1 },
  { start: 112, end: 150, words: ['PANEN', 'BERLIPAT!'], active: 1 },
];

export const Main: React.FC = () => {
  const f = useCurrentFrame();

  // Estafet kamera overlapping (Move 2 mulai di 72% Move 1, dst.)
  const camX =
    step(f, 0, 42, -90, EZ.amTail) +
    step(f, 30, 45, 180, EZ.amMid) +
    step(f, 64, 46, -120, EZ.amMid) +
    step(f, 98, 52, 30, EZ.amTail);

  const camY =
    step(f, 0, 42, 60, EZ.amTail) +
    step(f, 30, 45, -110, EZ.amMid) +
    step(f, 64, 46, 80, EZ.amMid) +
    step(f, 98, 52, -30, EZ.amTail);

  const camScale =
    1.18 +
    step(f, 0, 45, 0.14, EZ.amTail) +
    step(f, 34, 50, -0.1, EZ.amMid) +
    step(f, 72, 78, 0.16, EZ.amTail);

  // Gerak organik berkesinambungan (air, batang padi, karakter)
  const sway = Math.sin(f * 0.12) * 6;
  const bob = Math.sin(f * 0.18) * 8;
  const rippleR = 40 + ((f * 2.4) % 140);
  const rippleOpacity = interpolate((f * 2.4) % 140, [0, 140], [0.7, 0]);

  const currentCap =
    CAPTIONS.find((c) => f >= c.start && f < c.end) ||
    CAPTIONS[CAPTIONS.length - 1];
  const capPop = interpolate(
    f - currentCap.start,
    [0, 10],
    [0.78, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: EZ.amOut }
  );

  return (
    <AbsoluteFill style={{ backgroundColor: '#7ec8e3', overflow: 'hidden' }}>
      {/* Dunia Kamera Estafet */}
      <AbsoluteFill
        style={{
          transform: `translate(${camX}px, ${camY}px) scale(${camScale})`,
          transformOrigin: 'center center',
        }}
      >
        {/* Langit & Bukit Latar */}
        <div
          style={{
            position: 'absolute',
            inset: -200,
            background:
              'linear-gradient(180deg, #6dc5e8 0%, #bfe9f7 42%, #76b852 42%, #4e8d32 100%)',
          }}
        />

        {/* Petak Sawah Berair (Perspektif 2.5D) */}
        <svg
          width="1080"
          height="1920"
          viewBox="0 0 1080 1920"
          style={{ position: 'absolute', inset: 0 }}
        >
          {/* Tanah & Air Sawah */}
          <polygon
            points="120,860 960,860 1160,1760 -80,1760"
            fill="#3b8ea5"
            stroke="#5c4033"
            strokeWidth="22"
          />

          {/* Riak Air Dinamis */}
          <ellipse
            cx="540"
            cy="1320"
            rx={rippleR * 1.6}
            ry={rippleR * 0.65}
            fill="none"
            stroke="#ffffff"
            strokeWidth="5"
            opacity={rippleOpacity}
          />

          {/* Ikan Berenang di Sela Padi */}
          <g
            transform={`translate(${480 + Math.sin(f * 0.08) * 140}, ${
              1310 + Math.cos(f * 0.1) * 24
            })`}
          >
            <ellipse cx="0" cy="0" rx="46" ry="20" fill="#ff8c42" stroke="#1a1a1a" strokeWidth="5" />
            <polygon points="-42,0 -68,-18 -68,18" fill="#ff6b1a" stroke="#1a1a1a" strokeWidth="5" />
            <circle cx="24" cy="-5" r="4" fill="#1a1a1a" />
          </g>

          {/* Rumpun Padi Bergoyang */}
          {[260, 440, 660, 830].map((px, idx) => (
            <g
              key={px}
              transform={`translate(${px}, 1150) rotate(${
                sway * (idx % 2 === 0 ? 1 : -0.8)
              })`}
            >
              <path
                d="M0,0 Q-25,-120 -55,-210 M0,0 Q0,-140 5,-230 M0,0 Q28,-120 60,-200"
                stroke="#2d6a1e"
                strokeWidth="12"
                strokeLinecap="round"
                fill="none"
              />
              <ellipse cx="-55" cy="-215" rx="10" ry="24" fill="#f4c430" />
              <ellipse cx="5" cy="-235" rx="10" ry="24" fill="#f4c430" />
              <ellipse cx="60" cy="-205" rx="10" ry="24" fill="#f4c430" />
            </g>
          ))}

          {/* Karakter Petani Cutout 2D */}
          <g transform={`translate(540, ${830 + bob})`}>
            {/* Badan */}
            <rect
              x="-55"
              y="-40"
              width="110"
              height="135"
              rx="32"
              fill="#2b59c3"
              stroke="#1a1a1a"
              strokeWidth="7"
            />
            {/* Kepala */}
            <circle
              cx="0"
              cy="-110"
              r="62"
              fill="#ffd6b0"
              stroke="#1a1a1a"
              strokeWidth="7"
            />
            {/* Caping Petani */}
            <polygon
              points="-95,-145 95,-145 0,-215"
              fill="#e6b85c"
              stroke="#1a1a1a"
              strokeWidth="7"
              strokeLinejoin="round"
            />
            {/* Mata & Pipi */}
            <circle cx="-20" cy="-108" r="6" fill="#1a1a1a" />
            <circle cx="20" cy="-108" r="6" fill="#1a1a1a" />
            <ellipse cx="-34" cy="-94" rx="10" ry="6" fill="#ff8fa3" opacity="0.8" />
            <ellipse cx="34" cy="-94" rx="10" ry="6" fill="#ff8fa3" opacity="0.8" />
            <path
              d="M-14,-86 Q0,-72 14,-86"
              stroke="#1a1a1a"
              strokeWidth="5"
              fill="none"
              strokeLinecap="round"
            />
          </g>
        </svg>
      </AbsoluteFill>

      {/* Kinetic Captions (Lower-Third dengan Highlight Kuning) */}
      <div
        style={{
          position: 'absolute',
          bottom: 240,
          width: '100%',
          display: 'flex',
          justifyContent: 'center',
          gap: 20,
          transform: `scale(${capPop})`,
        }}
      >
        {currentCap.words.map((word, i) => (
          <span
            key={`${currentCap.start}-${word}`}
            style={{
              fontFamily: 'system-ui, -apple-system, sans-serif',
              fontWeight: 900,
              fontSize: 78,
              color: i === currentCap.active ? '#ffe600' : '#ffffff',
              WebkitTextStroke: '14px #111111',
              paintOrder: 'stroke fill',
              textShadow: '0 8px 0 #111111',
              letterSpacing: 1,
            }}
          >
            {word}
          </span>
        ))}
      </div>
    </AbsoluteFill>
  );
};
