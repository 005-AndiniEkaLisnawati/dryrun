import { useId } from 'react';

export type MascotMood = 'happy' | 'cheer' | 'thinking' | 'oops' | 'sleepy';

/**
 * Dru — maskot DryRun: tetesan air pakai headband & sepatu lari ("dry run" = gladi bersih).
 * Murni SVG, aman dipakai di Server Component. Animasi via kelas CSS di globals.css.
 */
export function Mascot({
  mood = 'happy',
  size = 160,
  animated = true,
  className = '',
  title = 'Dru, maskot DryRun',
}: {
  mood?: MascotMood;
  size?: number;
  animated?: boolean;
  className?: string;
  title?: string;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const body = `dru-body-${uid}`;
  const clip = `dru-clip-${uid}`;
  const shade = `dru-shade-${uid}`;

  const BODY_PATH = 'M100 14 C121 52 166 90 166 138 A66 66 0 0 1 34 138 C34 90 79 52 100 14 Z';
  const anim = animated ? '' : ' mascot-static';

  return (
    <svg
      viewBox="0 0 200 236"
      width={size}
      height={(size * 236) / 200}
      role="img"
      aria-label={title}
      className={`mascot overflow-visible${anim} ${className}`}
    >
      <defs>
        <linearGradient id={body} x1="0.2" y1="0" x2="0.8" y2="1">
          <stop offset="0" stopColor="#a5b4fc" />
          <stop offset="0.55" stopColor="#818cf8" />
          <stop offset="1" stopColor="#6366f1" />
        </linearGradient>
        <radialGradient id={shade} cx="0.75" cy="0.85" r="0.6">
          <stop offset="0" stopColor="#4338ca" stopOpacity="0.45" />
          <stop offset="1" stopColor="#4338ca" stopOpacity="0" />
        </radialGradient>
        <clipPath id={clip}>
          <path d={BODY_PATH} />
        </clipPath>
      </defs>

      {/* bayangan lantai */}
      <ellipse className="mascot-shadow" cx="100" cy="228" rx="44" ry="6" fill="currentColor" opacity="0.12" />

      <g className="mascot-bob">
        {/* kaki + sepatu */}
        <g strokeLinecap="round">
          <path d="M84 196 L82 212" stroke="#4f46e5" strokeWidth="8" />
          <path d="M116 196 L118 212" stroke="#4f46e5" strokeWidth="8" />
          <path d="M68 214 q0 -9 14 -9 q10 0 11 9 z" fill="#fb7185" />
          <path d="M107 214 q1 -9 11 -9 q14 0 14 9 z" fill="#fb7185" />
          <rect x="66" y="212" width="29" height="5" rx="2.5" fill="#fff" />
          <rect x="105" y="212" width="29" height="5" rx="2.5" fill="#fff" />
        </g>

        {/* lengan belakang */}
        <Arms mood={mood} />

        {/* badan */}
        <path d={BODY_PATH} fill={`url(#${body})`} />
        <g clipPath={`url(#${clip})`}>
          <rect x="0" y="0" width="200" height="236" fill={`url(#${shade})`} />
          {/* headband */}
          <path d="M10 84 Q100 112 190 84 L190 101 Q100 129 10 101 Z" fill="#fb7185" />
          <path d="M10 92 Q100 120 190 92" stroke="#fff" strokeOpacity="0.55" strokeWidth="2.5" fill="none" />
        </g>
        {/* ekor ikatan headband */}
        <path className="mascot-ribbon" d="M156 96 q16 -6 24 -18 q-2 14 -16 24 z M158 102 q18 2 28 -4 q-8 12 -26 12 z" fill="#f43f5e" />

        {/* kilau */}
        <ellipse cx="74" cy="66" rx="7" ry="15" transform="rotate(28 74 66)" fill="#fff" opacity="0.55" />
        <circle cx="64" cy="88" r="3.5" fill="#fff" opacity="0.5" />

        <Face mood={mood} />
        {mood === 'thinking' && (
          <g>
            <path d="M164 150 Q174 180 142 182" stroke="#6366f1" strokeWidth="9" strokeLinecap="round" fill="none" />
            <circle cx="136" cy="180" r="7.5" fill="#818cf8" />
          </g>
        )}
      </g>

      <Extras mood={mood} />
    </svg>
  );
}

function Face({ mood }: { mood: MascotMood }) {
  const ink = '#1e1b4b';
  const cheeks = (
    <>
      <ellipse cx="62" cy="160" rx="9" ry="5.5" fill="#fb7185" opacity="0.45" />
      <ellipse cx="138" cy="160" rx="9" ry="5.5" fill="#fb7185" opacity="0.45" />
    </>
  );

  if (mood === 'cheer') {
    return (
      <g>
        <path d="M68 144 q10 -12 20 0" stroke={ink} strokeWidth="5" fill="none" strokeLinecap="round" />
        <path d="M112 144 q10 -12 20 0" stroke={ink} strokeWidth="5" fill="none" strokeLinecap="round" />
        {cheeks}
        <path d="M82 156 Q100 186 118 156 Z" fill={ink} />
        <path d="M90 168 Q100 180 110 168 Q100 162 90 168 Z" fill="#fb7185" />
      </g>
    );
  }

  if (mood === 'sleepy') {
    return (
      <g>
        <path d="M68 144 q10 8 20 0" stroke={ink} strokeWidth="4.5" fill="none" strokeLinecap="round" />
        <path d="M112 144 q10 8 20 0" stroke={ink} strokeWidth="4.5" fill="none" strokeLinecap="round" />
        {cheeks}
        <ellipse cx="100" cy="166" rx="5" ry="6" fill={ink} />
      </g>
    );
  }

  // happy / thinking / oops — mata bulat dengan kedipan
  const look = mood === 'thinking' ? { dx: 4, dy: -4 } : { dx: 0, dy: 0 };
  return (
    <g>
      {mood === 'oops' && (
        <>
          <path d="M66 128 L86 122" stroke={ink} strokeWidth="4" strokeLinecap="round" />
          <path d="M134 128 L114 122" stroke={ink} strokeWidth="4" strokeLinecap="round" />
        </>
      )}
      {mood === 'thinking' && <path d="M112 124 q10 -6 20 0" stroke={ink} strokeWidth="4" fill="none" strokeLinecap="round" />}
      <g className="mascot-eyes">
        <ellipse cx={78 + look.dx} cy={142 + look.dy} rx="7.5" ry="9.5" fill={ink} />
        <ellipse cx={122 + look.dx} cy={142 + look.dy} rx="7.5" ry="9.5" fill={ink} />
        <circle cx={80.5 + look.dx} cy={138 + look.dy} r="2.8" fill="#fff" />
        <circle cx={124.5 + look.dx} cy={138 + look.dy} r="2.8" fill="#fff" />
      </g>
      {cheeks}
      {mood === 'happy' && <path d="M88 160 Q100 172 112 160" stroke={ink} strokeWidth="4.5" fill="none" strokeLinecap="round" />}
      {mood === 'thinking' && <path d="M92 166 Q102 161 112 165" stroke={ink} strokeWidth="4.5" fill="none" strokeLinecap="round" />}
      {mood === 'oops' && <path d="M88 168 q6 -6 12 0 q6 6 12 0" stroke={ink} strokeWidth="4.5" fill="none" strokeLinecap="round" />}
    </g>
  );
}

function Arms({ mood }: { mood: MascotMood }) {
  const s = { stroke: '#6366f1', strokeWidth: 9, strokeLinecap: 'round' as const, fill: 'none' };
  const hand = (x: number, y: number) => <circle cx={x} cy={y} r="7.5" fill="#818cf8" />;

  if (mood === 'cheer') {
    return (
      <g>
        <g className="mascot-wave-left">
          <path d="M42 140 Q24 118 22 94" {...s} />
          {hand(22, 92)}
        </g>
        <g className="mascot-wave">
          <path d="M158 140 Q176 118 178 94" {...s} />
          {hand(178, 92)}
        </g>
      </g>
    );
  }
  if (mood === 'thinking') {
    return (
      <g>
        <path d="M38 152 Q24 166 26 182" {...s} />
        {hand(26, 184)}
      </g>
    );
  }
  if (mood === 'oops') {
    return (
      <g>
        <path d="M38 150 Q20 134 30 112" {...s} />
        {hand(31, 110)}
        <path d="M162 150 Q180 134 170 112" {...s} />
        {hand(169, 110)}
      </g>
    );
  }
  if (mood === 'sleepy') {
    return (
      <g>
        <path d="M38 154 Q28 172 34 186" {...s} />
        {hand(35, 188)}
        <path d="M162 154 Q172 172 166 186" {...s} />
        {hand(165, 188)}
      </g>
    );
  }
  // happy: satu tangan melambai
  return (
    <g>
      <path d="M38 152 Q24 166 26 182" {...s} />
      {hand(26, 184)}
      <g className="mascot-wave">
        <path d="M160 146 Q182 132 184 106" {...s} />
        {hand(184, 104)}
      </g>
    </g>
  );
}

function Extras({ mood }: { mood: MascotMood }) {
  if (mood === 'cheer') {
    return (
      <g className="mascot-sparkle">
        <Sparkle x={20} y={50} r={9} color="#fbbf24" />
        <Sparkle x={182} y={44} r={7} color="#34d399" />
        <Sparkle x={160} y={10} r={5} color="#fb7185" />
        <circle cx="40" cy="20" r="3.5" fill="#818cf8" />
        <circle cx="192" cy="78" r="3" fill="#fbbf24" />
      </g>
    );
  }
  if (mood === 'thinking') {
    return (
      <g className="mascot-sparkle">
        <circle cx="150" cy="48" r="4" fill="#c7d2fe" />
        <circle cx="162" cy="32" r="6" fill="#c7d2fe" />
        <text x="172" y="22" fontSize="30" fontWeight="700" fill="#6366f1" fontFamily="ui-sans-serif, system-ui">?</text>
      </g>
    );
  }
  if (mood === 'oops') {
    return <path className="mascot-sparkle" d="M150 60 q8 12 0 18 q-8 -6 0 -18 z" fill="#7dd3fc" />;
  }
  if (mood === 'sleepy') {
    return (
      <g className="mascot-zzz" fill="#818cf8" fontFamily="ui-sans-serif, system-ui" fontWeight="700">
        <text x="140" y="52" fontSize="22">z</text>
        <text x="158" y="34" fontSize="16">z</text>
        <text x="172" y="20" fontSize="12">z</text>
      </g>
    );
  }
  return null;
}

function Sparkle({ x, y, r, color }: { x: number; y: number; r: number; color: string }) {
  return <path d={`M${x} ${y - r} Q${x} ${y} ${x + r} ${y} Q${x} ${y} ${x} ${y + r} Q${x} ${y} ${x - r} ${y} Q${x} ${y} ${x} ${y - r} Z`} fill={color} />;
}
