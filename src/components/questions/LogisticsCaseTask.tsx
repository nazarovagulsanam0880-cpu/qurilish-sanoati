import { CheckCircle2, AlertTriangle, XCircle, Route, TrendingUp, BarChart3 } from 'lucide-react';
import type { LogisticsCaseQuestion } from '../../types/simulator';

interface LogisticsCaseTaskProps {
  question: LogisticsCaseQuestion;
  selectedSolutionId: string | null;
  isSubmitted: boolean;
  onSelect: (solutionId: string) => void;
  onSubmit: () => void;
}

const METRIC_ICONS = [Route, TrendingUp, BarChart3];

export function LogisticsCaseTask({
  question,
  selectedSolutionId,
  isSubmitted,
  onSelect,
  onSubmit,
}: LogisticsCaseTaskProps) {
  return (
    <div className="space-y-6">
      {/* Quantitative Economic-Geography Case Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {question.metrics.map((metric, idx) => {
          const Icon = METRIC_ICONS[idx % METRIC_ICONS.length];
          return (
            <div
              key={metric.label}
              className="bg-slate-900 text-white border border-slate-800 rounded-xl p-4 flex items-start justify-between gap-3"
            >
              <div>
                <div className="text-xs font-medium text-slate-400">{metric.label}</div>
                <div className="font-mono text-lg sm:text-xl font-semibold text-amber-400 tabular-nums mt-1">
                  {metric.value}
                </div>
              </div>
              <Icon className="w-5 h-5 text-sky-400 shrink-0 mt-0.5" aria-hidden="true" />
            </div>
          );
        })}
      </div>

      {/* Strategic Solutions Grid */}
      <div className="space-y-3">
        <div className="text-xs font-semibold text-slate-500">
          Eng oqilona geografik-iqtisodiy yechimni tanlang:
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {question.solutions.map((sol, idx) => {
            const isSelected = selectedSolutionId === sol.id;
            const isCorrect = isSubmitted && sol.id === question.correctSolutionId;
            const isPartial = isSubmitted && sol.id === question.partialSolutionId;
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
                key={sol.id}
                type="button"
                disabled={isSubmitted}
                onClick={() => onSelect(sol.id)}
                className={`text-left border rounded-xl p-5 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 ${
                  isSubmitted ? 'cursor-default' : 'cursor-pointer'
                } ${cardStyle}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`font-mono text-xs font-bold w-6 h-6 rounded flex items-center justify-center shrink-0 ${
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
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <h3 className="font-display text-base font-semibold text-slate-900">
                      {sol.title}
                    </h3>
                  </div>

                  {isCorrect && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 shrink-0">
                      <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                      Eng samarali
                    </span>
                  )}
                  {isPartial && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 shrink-0">
                      <AlertTriangle className="w-4 h-4" aria-hidden="true" />
                      Qisman yechim
                    </span>
                  )}
                  {isWrongSelected && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-700 shrink-0">
                      <XCircle className="w-4 h-4" aria-hidden="true" />
                      Samarasiz
                    </span>
                  )}
                </div>

                <p className="text-sm text-slate-600 mt-2.5 leading-relaxed pl-8">
                  {sol.description}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {!isSubmitted && (
        <div className="flex justify-end">
          <button
            type="button"
            disabled={!selectedSolutionId}
            onClick={onSubmit}
            className="px-6 py-3 text-sm font-semibold text-white bg-sky-700 hover:bg-sky-800 disabled:bg-slate-200 disabled:text-slate-400 rounded-lg transition-colors duration-150 cursor-pointer disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-2"
          >
            Yechimni tasdiqlash
          </button>
        </div>
      )}
    </div>
  );
}
