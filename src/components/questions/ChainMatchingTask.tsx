import { useLayoutEffect, useRef, useState } from 'react';
import { Link2, Unlink, CheckCircle2, XCircle } from 'lucide-react';
import type { ChainMatchingQuestion } from '../../types/simulator';

interface ChainMatchingTaskProps {
  question: ChainMatchingQuestion;
  matches: Record<string, string>;
  isSubmitted: boolean;
  onUpdateMatches: (next: Record<string, string>) => void;
  onSubmit: () => void;
}

const PAIR_COLORS = ['#0284C7', '#059669', '#D97706', '#7C3AED'];

interface ConnectorLine {
  id: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: string;
}

export function ChainMatchingTask({
  question,
  matches,
  isSubmitted,
  onUpdateMatches,
  onSubmit,
}: ChainMatchingTaskProps) {
  const [activeRawId, setActiveRawId] = useState<string | null>(null);
  const boardRef = useRef<HTMLDivElement | null>(null);
  const leftRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const rightRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [lines, setLines] = useState<ConnectorLine[]>([]);

  useLayoutEffect(() => {
    const computeLines = () => {
      const board = boardRef.current;
      if (!board) return;
      const boardRect = board.getBoundingClientRect();
      const nextLines: ConnectorLine[] = [];

      question.pairs.forEach((pair, idx) => {
        const targetProductId = matches[pair.id];
        if (!targetProductId) return;
        const leftEl = leftRefs.current[pair.id];
        const rightEl = rightRefs.current[targetProductId];
        if (!leftEl || !rightEl) return;

        const leftRect = leftEl.getBoundingClientRect();
        const rightRect = rightEl.getBoundingClientRect();

        if (rightRect.left <= leftRect.right) return;

        let color = PAIR_COLORS[idx % PAIR_COLORS.length];
        if (isSubmitted) {
          color = targetProductId === pair.id ? '#059669' : '#DC2626';
        }

        nextLines.push({
          id: pair.id,
          x1: leftRect.right - boardRect.left,
          y1: leftRect.top - boardRect.top + leftRect.height / 2,
          x2: rightRect.left - boardRect.left,
          y2: rightRect.top - boardRect.top + rightRect.height / 2,
          color,
        });
      });

      setLines(nextLines);
    };

    computeLines();
    const observer = new ResizeObserver(computeLines);
    if (boardRef.current) {
      observer.observe(boardRef.current);
    }
    window.addEventListener('resize', computeLines);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', computeLines);
    };
  }, [matches, isSubmitted, question.pairs]);

  const handleRawClick = (rawId: string) => {
    if (isSubmitted) return;
    setActiveRawId((prev) => (prev === rawId ? null : rawId));
  };

  const handleProductClick = (productId: string) => {
    if (isSubmitted) return;

    if (activeRawId) {
      const next = { ...matches };
      for (const [k, v] of Object.entries(next)) {
        if (v === productId) {
          delete next[k];
        }
      }
      next[activeRawId] = productId;
      onUpdateMatches(next);
      setActiveRawId(null);
      return;
    }

    const existingRaw = Object.entries(matches).find(([, v]) => v === productId)?.[0];
    if (existingRaw) {
      const next = { ...matches };
      delete next[existingRaw];
      onUpdateMatches(next);
    }
  };

  const handleUnlinkRaw = (rawId: string) => {
    if (isSubmitted) return;
    const next = { ...matches };
    delete next[rawId];
    onUpdateMatches(next);
  };

  const matchedCount = Object.keys(matches).length;
  const totalPairs = question.pairs.length;

  return (
    <div className="space-y-6">
      <div className="bg-slate-900 text-white border border-slate-800 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-sm">
        <span className="text-slate-200">
          {activeRawId
            ? "Endi o'ng ustundan mos tayyor qurilish materialini tanlang."
            : "Chap ustundan tabiiy xomashyoni tanlang va o'ng ustundagi tayyor mahsulot bilan bog'lang."}
        </span>
        <span className="font-mono text-xs font-semibold text-amber-400 tabular-nums shrink-0">
          Bog'langan: {matchedCount} / {totalPairs}
        </span>
      </div>

      <div ref={boardRef} className="relative">
        {/* Live SVG Bezier Connectors on Desktop */}
        {lines.length > 0 && (
          <svg
            className="hidden md:block absolute inset-0 w-full h-full pointer-events-none z-10"
            aria-hidden="true"
          >
            {lines.map((line) => {
              const midX = (line.x1 + line.x2) / 2;
              const d = `M ${line.x1} ${line.y1} C ${midX} ${line.y1}, ${midX} ${line.y2}, ${line.x2} ${line.y2}`;
              return (
                <g key={line.id}>
                  <path
                    d={d}
                    fill="none"
                    stroke={line.color}
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                  <circle cx={line.x1} cy={line.y1} r="4.5" fill={line.color} />
                  <circle cx={line.x2} cy={line.y2} r="4.5" fill={line.color} />
                </g>
              );
            })}
          </svg>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-16 items-start">
          {/* Left Column: Raw Materials */}
          <div className="space-y-3">
            <div className="text-xs font-semibold text-slate-500 px-1">
              1. Tabiiy xomashyo va mineral resurslar
            </div>
            {question.pairs.map((pair, idx) => {
              const matchedProductId = matches[pair.id];
              const matchedProduct = question.shuffledProducts.find((p) => p.id === matchedProductId);
              const isActive = activeRawId === pair.id;
              const isCorrect = isSubmitted && matchedProductId === pair.id;
              const isWrong = isSubmitted && matchedProductId !== pair.id;
              const pairColor = PAIR_COLORS[idx % PAIR_COLORS.length];

              let borderStyle = 'bg-white border-slate-200 hover:border-sky-300';
              if (isCorrect) {
                borderStyle = 'bg-emerald-50/80 border-emerald-500';
              } else if (isWrong) {
                borderStyle = 'bg-red-50/80 border-red-400';
              } else if (isActive) {
                borderStyle = 'bg-sky-50 border-sky-700 ring-1 ring-sky-700';
              } else if (matchedProduct) {
                borderStyle = 'bg-white border-sky-400';
              }

              return (
                <div
                  key={pair.id}
                  ref={(el) => {
                    leftRefs.current[pair.id] = el;
                  }}
                  className={`relative z-20 border rounded-xl p-4 transition-colors duration-150 ${borderStyle}`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <button
                      type="button"
                      disabled={isSubmitted}
                      onClick={() => handleRawClick(pair.id)}
                      className={`flex-1 text-left focus-visible:outline-none ${
                        isSubmitted ? 'cursor-default' : 'cursor-pointer'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className="font-mono text-xs font-bold w-6 h-6 rounded flex items-center justify-center shrink-0 text-white"
                          style={{ backgroundColor: isActive ? '#0F172A' : pairColor }}
                        >
                          {idx + 1}
                        </span>
                        <span className="font-display text-base font-semibold text-slate-900">
                          {pair.rawMaterial}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 mt-1.5 pl-8">
                        {pair.rawDetail}
                      </p>
                    </button>

                    {matchedProduct && !isSubmitted && (
                      <button
                        type="button"
                        onClick={() => handleUnlinkRaw(pair.id)}
                        aria-label={`${pair.rawMaterial} bog'lanishini uzish`}
                        className="p-1.5 text-slate-400 hover:text-red-600 rounded transition-colors cursor-pointer"
                      >
                        <Unlink className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  {matchedProduct && (
                    <div className="mt-3 pt-2.5 border-t border-slate-100 pl-8 flex items-center justify-between gap-2 text-xs">
                      <span className="inline-flex items-center gap-1.5 font-medium text-sky-800">
                        <Link2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{matchedProduct.product}</span>
                      </span>
                      {isSubmitted && (
                        isCorrect ? (
                          <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                            +5 ball
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 font-semibold text-red-700">
                            <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                            To'g'risi: {pair.product}
                          </span>
                        )
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Right Column: Shuffled Finished Products */}
          <div className="space-y-3">
            <div className="text-xs font-semibold text-slate-500 px-1">
              2. Tayyor qurilish materiallari
            </div>
            {question.shuffledProducts.map((prod) => {
              const linkedRawEntry = Object.entries(matches).find(([, v]) => v === prod.id);
              const linkedRawIdx = linkedRawEntry
                ? question.pairs.findIndex((p) => p.id === linkedRawEntry[0])
                : -1;
              const linkedRaw = linkedRawIdx >= 0 ? question.pairs[linkedRawIdx] : null;

              const isTargetReady = Boolean(activeRawId) && !isSubmitted;
              const isCorrect = isSubmitted && linkedRaw?.id === prod.id;
              const isWrong = isSubmitted && linkedRaw && linkedRaw.id !== prod.id;

              let cardStyle = 'bg-white border-slate-200 hover:border-slate-300';
              if (isCorrect) {
                cardStyle = 'bg-emerald-50/80 border-emerald-500';
              } else if (isWrong) {
                cardStyle = 'bg-red-50/80 border-red-400';
              } else if (linkedRaw) {
                cardStyle = 'bg-sky-50/60 border-sky-400';
              } else if (isTargetReady) {
                cardStyle = 'bg-white border-sky-400 hover:border-sky-600 hover:bg-sky-50/40';
              }

              return (
                <button
                  key={prod.id}
                  ref={(el) => {
                    rightRefs.current[prod.id] = el;
                  }}
                  type="button"
                  disabled={isSubmitted}
                  onClick={() => handleProductClick(prod.id)}
                  className={`relative z-20 w-full text-left border rounded-xl p-4 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 ${
                    isSubmitted ? 'cursor-default' : 'cursor-pointer'
                  } ${cardStyle}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-base font-semibold text-slate-900">
                      {prod.product}
                    </span>
                    {linkedRaw && (
                      <span
                        className="font-mono text-xs font-semibold shrink-0"
                        style={{ color: PAIR_COLORS[linkedRawIdx % PAIR_COLORS.length] }}
                      >
                        #{linkedRawIdx + 1} bilan bog'landi
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-600 mt-1.5">
                    {prod.productDetail}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {!isSubmitted && (
        <div className="flex justify-end">
          <button
            type="button"
            disabled={matchedCount < totalPairs}
            onClick={onSubmit}
            className="px-6 py-3 text-sm font-semibold text-white bg-sky-700 hover:bg-sky-800 disabled:bg-slate-200 disabled:text-slate-400 rounded-lg transition-colors duration-150 cursor-pointer disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-2"
          >
            Zanjirni tekshirish
          </button>
        </div>
      )}
    </div>
  );
}
