import { useId } from 'react';

export type MascotMood = 'happy' | 'cheer' | 'thinking' | 'oops' | 'sleepy';

const INK = '#0e0e0d';
const BODY = '#3d63f5';
const SHADE = '#2a4de0';
const PEN = '#e2462c';
const MARKER = '#ffe14d';
const PAPER = '#ffffff';

/**
 * Dru — maskot DryRun: tetesan air pakai headband & sepatu lari ("dry run" = gladi bersih).
 * Gaya stiker: warna flat + outline tinta. Murni SVG, aman di Server Component.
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
  const clip = `dru-clip-${uid}`;
  const BODY_PATH = 'M100 14 C121 52 166 90 166 138 A66 66 0 0 1 34 138 C34 90 79 52 100 14 Z';

  return (
    <svg
      viewBox="-6 -6 212 248"
      width={size}
      height={(size * 248) / 212}
      role="img"
      aria-label={title}
      className={`mascot overflow-visible${animated ? '' : ' mascot-static'} ${className}`}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <defs>
        <clipPath id={clip}>
          <path d={BODY_PATH} />
        </clipPath>
      </defs>

      <ellipse className="mascot-shadow" cx="100" cy="230" rx="46" ry="5" fill={INK} opacity="0.14" />

      <g className="mascot-bob">
        {/* kaki + sepatu */}
        <path d="M84 196 L82 212 M116 196 L118 212" stroke={INK} strokeWidth="7" />
        <path d="M66 217 q0 -13 16 -13 q12 0 13 13 z" fill={PAPER} stroke={INK} strokeWidth="3.5" />
        <path d="M105 217 q1 -13 13 -13 q16 0 16 13 z" fill={PAPER} stroke={INK} strokeWidth="3.5" />
        <path d="M74 212 l12 -5 M113 207 l12 5" stroke={PEN} strokeWidth="3.5" />

        <Arms mood={mood} />

        {/* badan */}
        <path d={BODY_PATH} fill={BODY} />
        <g clipPath={`url(#${clip})`}>
          <circle cx="132" cy="176" r="70" fill={SHADE} opacity="0.55" />
          <circle cx="112" cy="150" r="74" fill={BODY} />
          <path d="M10 84 Q100 112 190 84 L190 102 Q100 130 10 102 Z" fill={PEN} stroke={INK} strokeWidth="3.5" />
          <path d="M10 93 Q100 121 190 93" stroke={PAPER} strokeWidth="2.5" fill="none" strokeDasharray="7 6" />
        </g>
        <path d={BODY_PATH} fill="none" stroke={INK} strokeWidth="5" />

        {/* ekor ikatan headband */}
        <path
          className="mascot-ribbon"
          d="M157 95 q15 -6 24 -19 q-1 15 -17 26 z M159 102 q18 2 29 -5 q-8 14 -27 13 z"
          fill={PEN}
          stroke={INK}
          strokeWidth="3.5"
        />

        {/* kilau */}
        <path d="M66 82 Q70 58 86 44" stroke={PAPER} strokeWidth="7" fill="none" />
        <circle cx="62" cy="98" r="3.5" fill={PAPER} />

        <Face mood={mood} />

        {mood === 'thinking' && <Arm d="M164 150 Q176 182 142 182" hand={[136, 180]} />}
      </g>

      <Extras mood={mood} />
    </svg>
  );
}

function Arm({ d, hand }: { d: string; hand: [number, number] }) {
  return (
    <g>
      <path d={d} stroke={INK} strokeWidth="14" fill="none" />
      <path d={d} stroke={BODY} strokeWidth="7" fill="none" />
      <circle cx={hand[0]} cy={hand[1]} r="8" fill={BODY} stroke={INK} strokeWidth="3.5" />
    </g>
  );
}

function Face({ mood }: { mood: MascotMood }) {
  const cheeks = (
    <>
      <ellipse cx="62" cy="161" rx="9" ry="5" fill={PEN} opacity="0.35" />
      <ellipse cx="138" cy="161" rx="9" ry="5" fill={PEN} opacity="0.35" />
    </>
  );
  const line = { stroke: INK, strokeWidth: 5, fill: 'none' };

  if (mood === 'cheer') {
    return (
      <g>
        <path d="M68 145 q10 -13 20 0" {...line} />
        <path d="M112 145 q10 -13 20 0" {...line} />
        {cheeks}
        <path d="M80 156 Q100 190 120 156 Z" fill={INK} stroke={INK} strokeWidth="3" />
        <path d="M90 170 Q100 182 110 170 Q100 163 90 170 Z" fill={PEN} />
      </g>
    );
  }

  if (mood === 'sleepy') {
    return (
      <g>
        <path d="M68 145 q10 8 20 0" {...line} />
        <path d="M112 145 q10 8 20 0" {...line} />
        {cheeks}
        <ellipse cx="100" cy="167" rx="5" ry="6" fill={INK} />
      </g>
    );
  }

  const look = mood === 'thinking' ? { dx: 4, dy: -4 } : { dx: 0, dy: 0 };
  return (
    <g>
      {mood === 'oops' && (
        <>
          <path d="M66 128 L86 121" {...line} strokeWidth={4.5} />
          <path d="M134 128 L114 121" {...line} strokeWidth={4.5} />
        </>
      )}
      {mood === 'thinking' && <path d="M112 124 q10 -6 20 0" {...line} strokeWidth={4.5} />}
      <g className="mascot-eyes">
        <ellipse cx={78 + look.dx} cy={143 + look.dy} rx="8" ry="10" fill={INK} />
        <ellipse cx={122 + look.dx} cy={143 + look.dy} rx="8" ry="10" fill={INK} />
        <circle cx={81 + look.dx} cy={139 + look.dy} r="3" fill={PAPER} />
        <circle cx={125 + look.dx} cy={139 + look.dy} r="3" fill={PAPER} />
      </g>
      {cheeks}
      {mood === 'happy' && <path d="M87 161 Q100 174 113 161" {...line} />}
      {mood === 'thinking' && <path d="M91 167 Q102 161 113 166" {...line} />}
      {mood === 'oops' && <path d="M87 169 q6.5 -7 13 0 q6.5 7 13 0" {...line} />}
    </g>
  );
}

function Arms({ mood }: { mood: MascotMood }) {
  if (mood === 'cheer') {
    return (
      <g>
        <g className="mascot-wave-left">
          <Arm d="M44 140 Q24 118 22 94" hand={[22, 90]} />
        </g>
        <g className="mascot-wave">
          <Arm d="M156 140 Q176 118 178 94" hand={[178, 90]} />
        </g>
      </g>
    );
  }
  if (mood === 'thinking') return <Arm d="M40 152 Q24 166 26 184" hand={[26, 186]} />;
  if (mood === 'oops') {
    return (
      <g>
        <Arm d="M40 150 Q20 134 30 112" hand={[31, 108]} />
        <Arm d="M160 150 Q180 134 170 112" hand={[169, 108]} />
      </g>
    );
  }
  if (mood === 'sleepy') {
    return (
      <g>
        <Arm d="M40 154 Q28 172 34 188" hand={[35, 190]} />
        <Arm d="M160 154 Q172 172 166 188" hand={[165, 190]} />
      </g>
    );
  }
  return (
    <g>
      <Arm d="M40 152 Q24 166 26 184" hand={[26, 186]} />
      <g className="mascot-wave">
        <Arm d="M160 146 Q182 132 184 106" hand={[184, 102]} />
      </g>
    </g>
  );
}

function Extras({ mood }: { mood: MascotMood }) {
  if (mood === 'cheer') {
    return (
      <g className="mascot-sparkle" stroke={INK} strokeWidth="3">
        <Sparkle x={14} y={46} r={11} color={MARKER} />
        <Sparkle x={188} y={40} r={9} color={PEN} />
        <path d="M150 4 l6 10 M164 0 l-2 12 M40 10 l8 8" />
      </g>
    );
  }
  if (mood === 'thinking') {
    return (
      <g className="mascot-sparkle">
        <circle cx="150" cy="50" r="4" fill={PAPER} stroke={INK} strokeWidth="2.5" />
        <circle cx="162" cy="33" r="6" fill={PAPER} stroke={INK} strokeWidth="2.5" />
        <text x="172" y="24" fontSize="34" fill={PEN} fontFamily="var(--font-archivo), sans-serif" fontWeight="800">?</text>
      </g>
    );
  }
  if (mood === 'oops') {
    return <path className="mascot-sparkle" d="M150 56 q9 13 0 20 q-9 -7 0 -20 z" fill="#9fd3ff" stroke={INK} strokeWidth="3" />;
  }
  if (mood === 'sleepy') {
    return (
      <g className="mascot-zzz" fill={INK} fontFamily="var(--font-archivo), sans-serif" fontWeight="800">
        <text x="140" y="54" fontSize="26">z</text>
        <text x="158" y="34" fontSize="19">z</text>
        <text x="173" y="18" fontSize="14">z</text>
      </g>
    );
  }
  return null;
}

function Sparkle({ x, y, r, color }: { x: number; y: number; r: number; color: string }) {
  return (
    <path
      d={`M${x} ${y - r} Q${x} ${y} ${x + r} ${y} Q${x} ${y} ${x} ${y + r} Q${x} ${y} ${x - r} ${y} Q${x} ${y} ${x} ${y - r} Z`}
      fill={color}
    />
  );
}
