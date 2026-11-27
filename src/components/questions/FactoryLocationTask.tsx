import { Mountain, TrainFront, Zap, Pickaxe, Building2, Droplets, CheckCircle2, AlertTriangle, XCircle } from 'lucide-react';
import type { FactoryLocationQuestion } from '../../types/simulator';

interface FactoryLocationTaskProps {
  question: FactoryLocationQuestion;
  selectedZoneId: 'A' | 'B' | 'C' | 'D' | null;
  isSubmitted: boolean;
  onSelect: (zoneId: 'A' | 'B' | 'C' | 'D') => void;
  onSubmit: () => void;
}

export function FactoryLocationTask({
  question,
  selectedZoneId,
  isSubmitted,
  onSelect,
  onSubmit,
}: FactoryLocationTaskProps) {
  const { mapFeatures, zones, correctZoneId, partialZoneId } = question;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Interactive Topographic & Infrastructure Relief Map */}
        <div className="lg:col-span-7 bg-slate-50 border border-slate-200 rounded-xl p-4 sm:p-5">
          <div className="flex items-center justify-between gap-4 mb-3">
            <div>
              <div className="text-xs font-medium text-slate-500">Interaktiv relyef va infratuzilma xaritasi</div>
              <div className="font-display text-base font-semibold text-slate-900">
                {question.factoryType}
              </div>
            </div>
            <div className="text-xs font-mono text-slate-500 tabular-nums">
              1:250 000 · N 41° E 69°
            </div>
          </div>

          <div className="relative w-full aspect-[16/10] bg-[#E8EFE7] border border-slate-300 rounded-xl overflow-hidden shadow-inner">
            <svg
              viewBox="0 0 800 500"
              className="w-full h-full select-none"
              role="img"
              aria-label="Zavod joylashtirish hududi xaritasi"
            >
              <defs>
                <pattern id="mapGrid" width="64" height="64" patternUnits="userSpaceOnUse">
                  <path
                    d="M 64 0 L 0 0 0 64"
                    fill="none"
                    stroke="rgba(15,23,42,0.06)"
                    strokeWidth="1"
                  />
                </pattern>
                <linearGradient id="mountainGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#CBD5CE" />
                  <stop offset="100%" stopColor="#E1E8E0" />
                </linearGradient>
                <linearGradient id="riverGrad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#38BDF8" />
                  <stop offset="50%" stopColor="#0EA5E9" />
                  <stop offset="100%" stopColor="#0284C7" />
                </linearGradient>
              </defs>

              {/* Base terrain & grid */}
              <rect width="800" height="500" fill="#EDF3EC" />
              <rect width="800" height="500" fill="url(#mapGrid)" />

              {/* Topographic contour rings */}
              <ellipse cx="160" cy="195" rx="135" ry="85" fill="none" stroke="#B7C4B8" strokeWidth="1" strokeDasharray="4 4" />
              <ellipse cx="160" cy="195" rx="95" ry="58" fill="none" stroke="#B7C4B8" strokeWidth="1" />
              <ellipse cx="640" cy="405" rx="130" ry="75" fill="#E2E8F0" opacity="0.45" />

              {/* Mountain Ridge Silhouette */}
              <path
                d="M 0 138 Q 110 72 245 122 T 465 82 T 695 112 L 800 76 L 800 0 L 0 0 Z"
                fill="url(#mountainGrad)"
                stroke="#94A3B8"
                strokeWidth="1.5"
              />
              {/* Shaded Peaks */}
              <path
                d="M 38 78 L 95 22 L 152 78 M 176 72 L 236 18 L 296 72 M 474 62 L 534 16 L 592 62"
                fill="#FFFFFF"
                fillOpacity="0.45"
                stroke="#475569"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <rect x="64" y="82" width="175" height="22" rx="4" fill="rgba(255,255,255,0.85)" />
              <text x="72" y="97" fontSize="12" fontWeight="700" fill="#1E293B">
                {mapFeatures.mountainLabel}
              </text>

              {/* River with subtle outer bank */}
              <path
                d="M 0 335 C 180 292, 290 388, 470 332 C 620 286, 700 356, 800 316"
                fill="none"
                stroke="#BAE6FD"
                strokeWidth="24"
                strokeLinecap="round"
              />
              <path
                d="M 0 335 C 180 292, 290 388, 470 332 C 620 286, 700 356, 800 316"
                fill="none"
                stroke="url(#riverGrad)"
                strokeWidth="12"
                strokeLinecap="round"
              />
              <rect x="315" y="348" width="165" height="20" rx="4" fill="rgba(255,255,255,0.88)" />
              <text x="323" y="362" fontSize="11" fontWeight="700" fill="#0369A1">
                {mapFeatures.riverLabel}
              </text>

              {/* High-Voltage Power Corridor */}
              <path
                d="M 565 135 L 630 270 L 635 395"
                fill="none"
                stroke="#D97706"
                strokeWidth="2"
                strokeDasharray="5 5"
              />

              {/* Railway Line & Freight Track */}
              <path
                d="M 40 455 L 258 272 L 542 252 L 765 150"
                fill="none"
                stroke="#1E293B"
                strokeWidth="5"
                strokeLinecap="round"
              />
              <path
                d="M 40 455 L 258 272 L 542 252 L 765 150"
                fill="none"
                stroke="#F8FAFC"
                strokeWidth="2.5"
                strokeDasharray="10 10"
              />
              {/* Rail bridge over river */}
              <rect x="200" y="314" width="22" height="16" rx="2" fill="#475569" transform="rotate(-38 211 322)" />
              <rect x="330" y="218" width="195" height="20" rx="4" fill="rgba(15,23,42,0.88)" />
              <text x="338" y="232" fontSize="11" fontWeight="600" fill="#F8FAFC">
                {mapFeatures.railwayLabel}
              </text>

              {/* Terraced Quarry Symbol */}
              <g transform="translate(120, 165)">
                <ellipse cx="22" cy="20" rx="26" ry="15" fill="#FDE68A" fillOpacity="0.65" stroke="#B45309" strokeWidth="1.5" />
                <ellipse cx="22" cy="20" rx="16" ry="9" fill="#F59E0B" fillOpacity="0.35" stroke="#B45309" strokeWidth="1.2" />
                <polygon points="15,24 22,10 29,24" fill="#92400E" />
                <rect x="52" y="6" width="155" height="21" rx="4" fill="rgba(255,255,255,0.9)" />
                <text x="58" y="20" fontSize="11" fontWeight="700" fill="#92400E">
                  {mapFeatures.quarryLabel}
                </text>
              </g>

              {/* Power Substation */}
              <g transform="translate(548, 114)">
                <rect x="0" y="0" width="26" height="26" rx="6" fill="#FEF3C7" stroke="#D97706" strokeWidth="2" />
                <path d="M 14 5 L 7 14 H 13 L 11 21 L 19 12 H 13 Z" fill="#B45309" />
                <rect x="32" y="3" width="145" height="20" rx="4" fill="rgba(255,255,255,0.9)" />
                <text x="38" y="17" fontSize="11" fontWeight="700" fill="#78350F">
                  {mapFeatures.powerLabel}
                </text>
              </g>

              {/* City Center Silhouette */}
              <g transform="translate(612, 382)">
                <rect x="0" y="0" width="34" height="32" rx="7" fill="#0F172A" stroke="#38BDF8" strokeWidth="2" />
                <rect x="6" y="13" width="6" height="14" fill="#38BDF8" />
                <rect x="14" y="7" width="6" height="20" fill="#FBBF24" />
                <rect x="22" y="11" width="6" height="16" fill="#E2E8F0" />
                <rect x="40" y="5" width="135" height="22" rx="4" fill="rgba(15,23,42,0.9)" />
                <text x="46" y="20" fontSize="12" fontWeight="700" fill="#FFFFFF">
                  {mapFeatures.cityLabel}
                </text>
              </g>

              {/* Candidate Zones A, B, C, D */}
              {zones.map((zone) => {
                const cx = (zone.x / 100) * 800;
                const cy = (zone.y / 100) * 500;
                const isSelected = selectedZoneId === zone.id;
                const isCorrect = isSubmitted && zone.id === correctZoneId;
                const isPartial = isSubmitted && zone.id === partialZoneId;
                const isWrongSelected = isSubmitted && isSelected && !isCorrect && !isPartial;

                let fill = '#FFFFFF';
                let stroke = '#0F172A';
                let textFill = '#0F172A';

                if (isCorrect) {
                  fill = '#059669';
                  stroke = '#064E3B';
                  textFill = '#FFFFFF';
                } else if (isPartial) {
                  fill = '#D97706';
                  stroke = '#78350F';
                  textFill = '#FFFFFF';
                } else if (isWrongSelected) {
                  fill = '#DC2626';
                  stroke = '#7F1D1D';
                  textFill = '#FFFFFF';
                } else if (isSelected) {
                  fill = '#0284C7';
                  stroke = '#0C4A6E';
                  textFill = '#FFFFFF';
                }

                return (
                  <g
                    key={zone.id}
                    transform={`translate(${cx}, ${cy})`}
                    onClick={() => !isSubmitted && onSelect(zone.id)}
                    className={isSubmitted ? 'cursor-default' : 'cursor-pointer'}
                    role="button"
                    tabIndex={isSubmitted ? -1 : 0}
                    aria-label={`${zone.id}-hudud: ${zone.name}`}
                    onKeyDown={(e) => {
                      if (!isSubmitted && (e.key === 'Enter' || e.key === ' ')) {
                        e.preventDefault();
                        onSelect(zone.id);
                      }
                    }}
                  >
                    {isSelected && !isSubmitted && (
                      <circle r="30" fill="rgba(2, 132, 199, 0.22)" stroke="#0284C7" strokeWidth="2" />
                    )}
                    <circle
                      r="21"
                      fill={fill}
                      stroke={stroke}
                      strokeWidth="3"
                    />
                    <text
                      textAnchor="middle"
                      dominantBaseline="central"
                      fontSize="15"
                      fontWeight="700"
                      fill={textFill}
                      style={{ fontFamily: 'IBM Plex Mono, monospace' }}
                    >
                      {zone.id}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="mt-3 pt-3 border-t border-slate-200 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <Mountain className="w-3.5 h-3.5 text-slate-600" aria-hidden="true" />
              Tog' tizmasi
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Pickaxe className="w-3.5 h-3.5 text-amber-700" aria-hidden="true" />
              Xomashyo koni
            </span>
            <span className="inline-flex items-center gap-1.5">
              <TrainFront className="w-3.5 h-3.5 text-slate-800" aria-hidden="true" />
              Temir yo'l
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Droplets className="w-3.5 h-3.5 text-sky-600" aria-hidden="true" />
              Suv havzasi
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-amber-600" aria-hidden="true" />
              Elektr stansiyasi
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5 text-sky-700" aria-hidden="true" />
              Iste'mol shahri
            </span>
          </div>
        </div>

        {/* Zone Analysis Cards */}
        <div className="lg:col-span-5 space-y-3">
          <div className="text-xs font-semibold text-slate-500">
            Eng maqbul nuqtani xaritadan yoki ro'yxatdan tanlang:
          </div>

          {zones.map((zone) => {
            const isSelected = selectedZoneId === zone.id;
            const isCorrect = isSubmitted && zone.id === correctZoneId;
            const isPartial = isSubmitted && zone.id === partialZoneId;
            const isWrongSelected = isSubmitted && isSelected && !isCorrect && !isPartial;

            let cardStyle = 'bg-white border-slate-200 hover:border-sky-300 hover:-translate-y-0.5';
            if (isCorrect) {
              cardStyle = 'bg-emerald-50/80 border-emerald-500';
            } else if (isPartial) {
              cardStyle = 'bg-amber-50/80 border-amber-500';
            } else if (isWrongSelected) {
              cardStyle = 'bg-red-50/80 border-red-400';
            } else if (isSelected) {
              cardStyle = 'bg-sky-50 border-sky-700 ring-1 ring-sky-700';
            }

            return (
              <button
                key={zone.id}
                type="button"
                disabled={isSubmitted}
                onClick={() => onSelect(zone.id)}
                className={`w-full text-left border rounded-xl p-4 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 ${
                  isSubmitted ? 'cursor-default' : 'cursor-pointer'
                } ${cardStyle}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`font-mono text-sm font-bold w-7 h-7 rounded-md flex items-center justify-center shrink-0 ${
                        isSelected && !isSubmitted
                          ? 'bg-sky-700 text-white'
                          : isCorrect
                          ? 'bg-emerald-700 text-white'
                          : isPartial
                          ? 'bg-amber-600 text-white'
                          : isWrongSelected
                          ? 'bg-red-600 text-white'
                          : 'bg-slate-900 text-white'
                      }`}
                    >
                      {zone.id}
                    </span>
                    <span className="font-display text-base font-semibold text-slate-900">
                      {zone.name}
                    </span>
                  </div>

                  {isCorrect && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                      <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                      Eng maqbul
                    </span>
                  )}
                  {isPartial && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700">
                      <AlertTriangle className="w-4 h-4" aria-hidden="true" />
                      Qisman maqbul
                    </span>
                  )}
                  {isWrongSelected && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-700">
                      <XCircle className="w-4 h-4" aria-hidden="true" />
                      Samarasiz
                    </span>
                  )}
                </div>

                <dl className="mt-3 space-y-1.5 text-xs text-slate-600">
                  <div className="flex gap-1.5">
                    <dt className="font-semibold text-slate-700 shrink-0">Xomashyo:</dt>
                    <dd>{zone.rawMaterialAccess}</dd>
                  </div>
                  <div className="flex gap-1.5">
                    <dt className="font-semibold text-slate-700 shrink-0">Transport:</dt>
                    <dd>{zone.transportAccess}</dd>
                  </div>
                  <div className="flex gap-1.5">
                    <dt className="font-semibold text-slate-700 shrink-0">Energiya/bozor:</dt>
                    <dd>{zone.energyAndMarket}</dd>
                  </div>
                  <div className="flex gap-1.5">
                    <dt className="font-semibold text-slate-700 shrink-0">Cheklov/xavf:</dt>
                    <dd>{zone.riskNote}</dd>
                  </div>
                </dl>
              </button>
            );
          })}

          {!isSubmitted && (
            <div className="pt-2">
              <button
                type="button"
                disabled={!selectedZoneId}
                onClick={onSubmit}
                className="w-full py-3 px-5 text-sm font-semibold text-white bg-sky-700 hover:bg-sky-800 disabled:bg-slate-200 disabled:text-slate-400 rounded-lg transition-colors duration-150 cursor-pointer disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-2"
              >
                Zavod o'rnini tasdiqlash
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
