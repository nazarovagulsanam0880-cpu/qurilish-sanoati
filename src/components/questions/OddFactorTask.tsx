import {
  Ban,
  CheckCircle2,
  XCircle,
  Pickaxe,
  TrainFront,
  Zap,
  Building2,
  CloudSun,
  Compass,
} from 'lucide-react';
import type { OddFactorOutQuestion } from '../../types/simulator';

interface OddFactorTaskProps {
  question: OddFactorOutQuestion;
  selectedFactorId: string | null;
  isSubmitted: boolean;
  onSelect: (factorId: string) => void;
  onSubmit: () => void;
}

function getCategoryIcon(category: string) {
  const lower = category.toLowerCase();
  if (lower.includes('xomashyo') || lower.includes('resurs') || lower.includes('kon')) {
    return Pickaxe;
  }
  if (lower.includes('transport') || lower.includes('logistika') || lower.includes("yo'l")) {
    return TrainFront;
  }
  if (lower.includes('energiya') || lower.includes('yoqilg') || lower.includes('elektr')) {
    return Zap;
  }
  if (lower.includes("iste'mol") || lower.includes('bozor') || lower.includes('qurilish')) {
    return Building2;
  }
  if (lower.includes('iqlim') || lower.includes('ekolog') || lower.includes('ob-havo')) {
    return CloudSun;
  }
  return Compass;
}

export function OddFactorTask({
  question,
  selectedFactorId,
  isSubmitted,
  onSelect,
  onSubmit,
}: OddFactorTaskProps) {
  return (
    <div className="space-y-6">
      <div className="bg-slate-900 text-white border border-slate-800 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-sm">
        <div>
          <span className="text-slate-400 mr-2">Tahlil obyekti:</span>
          <span className="font-semibold text-white">{question.targetIndustry}</span>
        </div>
        <span className="text-xs text-amber-300 font-medium">
          5 ta omildan 1 ta ortiqcha yoki xato omilni chiqarib tashlang
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {question.factors.map((factor, idx) => {
          const isSelected = selectedFactorId === factor.id;
          const isOdd = factor.id === question.oddFactorId;
          const CategoryIcon = getCategoryIcon(factor.category);

          let cardStyle = 'bg-white border-slate-200 hover:border-sky-300 hover:-translate-y-0.5';
          if (isSubmitted) {
            if (isOdd) {
              cardStyle = 'bg-emerald-50/80 border-emerald-500';
            } else if (isSelected && !isOdd) {
              cardStyle = 'bg-red-50/80 border-red-400';
            }
          } else if (isSelected) {
            cardStyle = 'bg-amber-50 border-amber-600 ring-1 ring-amber-600';
          }

          return (
            <button
              key={factor.id}
              type="button"
              disabled={isSubmitted}
              onClick={() => onSelect(factor.id)}
              className={`text-left border rounded-xl p-4 sm:p-5 flex flex-col justify-between transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 ${
                isSubmitted ? 'cursor-default' : 'cursor-pointer'
              } ${cardStyle}`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-3">
                  <span className="inline-flex items-center gap-1.5 font-medium text-slate-600">
                    <CategoryIcon className="w-4 h-4 text-sky-700" aria-hidden="true" />
                    <span className="font-mono font-semibold">0{idx + 1}.</span>
                    <span>{factor.category}</span>
                  </span>

                  {!isSubmitted && isSelected && (
                    <span className="inline-flex items-center gap-1 font-semibold text-amber-800">
                      <Ban className="w-3.5 h-3.5" aria-hidden="true" />
                      Chiqariladi
                    </span>
                  )}

                  {isSubmitted && isOdd && (
                    <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      Ortiqcha omil
                    </span>
                  )}

                  {isSubmitted && isSelected && !isOdd && (
                    <span className="inline-flex items-center gap-1 font-semibold text-red-700">
                      <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                      Muhim omil edi
                    </span>
                  )}
                </div>

                <h3
                  className={`font-display text-base font-semibold text-slate-900 ${
                    !isSubmitted && isSelected ? 'line-through decoration-amber-700/70' : ''
                  }`}
                >
                  {factor.label}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 mt-2 leading-relaxed">
                  {factor.description}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {!isSubmitted && (
        <div className="flex justify-end">
          <button
            type="button"
            disabled={!selectedFactorId}
            onClick={onSubmit}
            className="px-6 py-3 text-sm font-semibold text-white bg-sky-700 hover:bg-sky-800 disabled:bg-slate-200 disabled:text-slate-400 rounded-lg transition-colors duration-150 cursor-pointer disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-2"
          >
            Ortiqcha omilni tasdiqlash
          </button>
        </div>
      )}
    </div>
  );
}
