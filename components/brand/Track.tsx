import { Mascot } from './Mascot';

const LANE = 52;
const INNER = 190;
const CX = 620;
const CY = 620;

/**
 * Tikungan lintasan atletik dilihat dari atas: 6 lajur = 6 tahap latihan.
 * Dru berlari di lajur 3. Dirancang untuk duduk di pojok kanan-bawah blok merah hero.
 */
export function Track({ className = '' }: { className?: string }) {
  const radii = Array.from({ length: 7 }, (_, i) => INNER + i * LANE);
  // posisi Dru: tengah lajur 3, sudut 228°
  const r = INNER + LANE * 2.5;
  const a = (228 * Math.PI) / 180;
  const dx = ((CX + r * Math.cos(a)) / 620) * 100;
  const dy = ((CY + r * Math.sin(a)) / 620) * 100;

  return (
    <div className={`aspect-square ${className}`} aria-hidden="true">
      <svg viewBox="0 0 620 620" className="absolute inset-0 size-full">
        {/* lapangan dalam */}
        <path d={`M${CX - INNER} ${CY} A${INNER} ${INNER} 0 0 1 ${CX} ${CY - INNER} L${CX} ${CY} Z`} fill="#1f7a43" />
        <path d={`M${CX - INNER + 16} ${CY} A${INNER - 16} ${INNER - 16} 0 0 1 ${CX} ${CY - INNER + 16}`} fill="none" stroke="#fff" strokeOpacity="0.35" strokeWidth="2" />

        {/* garis lajur */}
        {radii.map(rad => (
          <path key={rad} d={`M${CX - rad} ${CY} A${rad} ${rad} 0 0 1 ${CX} ${CY - rad}`} fill="none" stroke="#fff" strokeWidth="3" />
        ))}

        {/* garis start bertingkat + nomor lajur */}
        {Array.from({ length: 6 }, (_, i) => {
          const r0 = INNER + i * LANE;
          const r1 = r0 + LANE;
          const ang = ((268 - i * 7) * Math.PI) / 180;
          const p0 = [CX + r0 * Math.cos(ang), CY + r0 * Math.sin(ang)];
          const p1 = [CX + r1 * Math.cos(ang), CY + r1 * Math.sin(ang)];
          const mid = r0 + LANE / 2;
          const nAng = ((258 - i * 7) * Math.PI) / 180;
          const n = [CX + mid * Math.cos(nAng), CY + mid * Math.sin(nAng)];
          return (
            <g key={i}>
              <line x1={p0[0]} y1={p0[1]} x2={p1[0]} y2={p1[1]} stroke="#fff" strokeWidth="5" />
              <text
                x={n[0]}
                y={n[1]}
                fill="#fff"
                fontSize="30"
                fontWeight="800"
                textAnchor="middle"
                dominantBaseline="central"
                transform={`rotate(${-i * 7 - 12} ${n[0]} ${n[1]})`}
                style={{ fontVariationSettings: "'wdth' 62", fontFamily: 'var(--font-archivo)' }}
              >
                {i + 1}
              </text>
            </g>
          );
        })}

        {/* garis finish kotak-kotak memotong semua lajur di sisi bawah */}
        {Array.from({ length: 24 * 2 }, (_, k) => {
          const col = k % 24;
          const row = Math.floor(k / 24);
          if ((col + row) % 2) return null;
          return <rect key={k} x={CX - INNER - LANE * 6 + col * 13} y={CY - 40 + row * 13} width="13" height="13" fill="#fff" />;
        })}
      </svg>

      <div className="absolute -translate-x-1/2 -translate-y-[78%]" style={{ left: `${dx}%`, top: `${dy}%` }}>
        <Mascot mood="happy" size={124} />
      </div>
    </div>
  );
}
