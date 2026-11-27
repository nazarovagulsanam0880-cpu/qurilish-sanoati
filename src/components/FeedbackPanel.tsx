import { CheckCircle2, AlertTriangle, XCircle, ArrowRight, BookOpen } from 'lucide-react';
import type { QuestionEvaluation } from '../types/simulator';

interface FeedbackPanelProps {
  evaluation: QuestionEvaluation;
  isLastQuestion: boolean;
  onNext: () => void;
}

export function FeedbackPanel({
  evaluation,
  isLastQuestion,
  onNext,
}: FeedbackPanelProps) {
  const statusConfig = {
    correct: {
      label: "To'g'ri yechim",
      Icon: CheckCircle2,
      containerClass: 'bg-emerald-50/70 border-emerald-200',
      badgeClass: 'text-emerald-800',
      scoreClass: 'text-emerald-700',
    },
    partial: {
      label: "Qisman to'g'ri",
      Icon: AlertTriangle,
      containerClass: 'bg-amber-50/70 border-amber-200',
      badgeClass: 'text-amber-800',
      scoreClass: 'text-amber-700',
    },
    incorrect: {
      label: "Noto'g'ri yechim",
      Icon: XCircle,
      containerClass: 'bg-red-50/70 border-red-200',
      badgeClass: 'text-red-800',
      scoreClass: 'text-red-700',
    },
  }[evaluation.status];

  const StatusIcon = statusConfig.Icon;

  return (
    <div
      className={`mt-6 border rounded-xl p-5 sm:p-6 transition-opacity duration-200 ${statusConfig.containerClass}`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-slate-200/80">
        <div className="flex items-center gap-2.5">
          <StatusIcon className={`w-5 h-5 shrink-0 ${statusConfig.badgeClass}`} aria-hidden="true" />
          <span className={`font-display text-base sm:text-lg font-semibold ${statusConfig.badgeClass}`}>
            {statusConfig.label}
          </span>
        </div>

        <div className={`font-mono text-base sm:text-lg font-semibold tabular-nums ${statusConfig.scoreClass}`}>
          +{evaluation.score} / {evaluation.maxScore} ball
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
        <div className="bg-white/80 border border-slate-200/80 rounded-lg p-3.5">
          <div className="text-xs font-semibold text-slate-500 mb-1">Sizning tanlovingiz</div>
          <div className="text-slate-800 font-medium">{evaluation.userSummary}</div>
        </div>
        <div className="bg-white/80 border border-slate-200/80 rounded-lg p-3.5">
          <div className="text-xs font-semibold text-slate-500 mb-1">Eng maqbul geografik javob</div>
          <div className="text-slate-900 font-semibold">{evaluation.correctSummary}</div>
        </div>
      </div>

      <div className="mt-4 bg-white border border-slate-200 rounded-lg p-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 mb-1.5">
          <BookOpen className="w-4 h-4 text-sky-700 shrink-0" aria-hidden="true" />
          <span>Nima uchun bunday?</span>
        </div>
        <p className="text-sm text-slate-700 leading-relaxed">
          {evaluation.explanation}
        </p>
      </div>

      <div className="mt-5 flex justify-end">
        <button
          type="button"
          onClick={onNext}
          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-2"
        >
          <span>{isLastQuestion ? "Yakuniy natijalarni ko'rish" : 'Keyingi topshiriq'}</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
