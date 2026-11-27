import { RefreshCw } from 'lucide-react';
import type { SimulatorQuestion, QuestionEvaluation } from '../types/simulator';

interface TopBarProps {
  questions: SimulatorQuestion[];
  currentIndex: number;
  evaluations: QuestionEvaluation[];
  isLoading: boolean;
  isSummary: boolean;
  onRefresh: () => void;
  onJumpToQuestion: (index: number) => void;
}

const STEP_SHORT_LABELS: Array<{ type: SimulatorQuestion['type']; label: string }> = [
  { type: 'factory_location', label: '1. Zavod' },
  { type: 'chain_matching', label: '2. Zanjir' },
  { type: 'odd_factor_out', label: '3. Omillar' },
  { type: 'logistics_case', label: '4. Logistika' },
  { type: 'cluster_mission', label: '5. Klaster' },
];

export function TopBar({
  questions,
  currentIndex,
  evaluations,
  isLoading,
  isSummary,
  onRefresh,
  onJumpToQuestion,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 bg-[#0F172A] text-white border-b border-slate-800">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4 sm:gap-8">
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            if (!isLoading && questions.length > 0 && !isSummary) {
              onJumpToQuestion(0);
            }
          }}
          className="font-display text-base sm:text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 rounded"
        >
          Qurilish Sanoati Simulyatori
        </a>

        <nav
          aria-label="Topshiriq bosqichlari"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-400"
        >
          {STEP_SHORT_LABELS.map((step, idx) => {
            const loadedQuestion = questions[idx];
            const isEvaluated = loadedQuestion
              ? evaluations.some((ev) => ev.questionId === loadedQuestion.id)
              : false;
            const isCurrent = !isSummary && idx === currentIndex && Boolean(loadedQuestion);
            const canJump =
              !isLoading &&
              Boolean(loadedQuestion) &&
              (isEvaluated || idx <= evaluations.length);

            return (
              <button
                key={step.type}
                type="button"
                disabled={!canJump}
                onClick={() => canJump && onJumpToQuestion(idx)}
                className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                  isCurrent
                    ? 'border-amber-400 text-white font-semibold'
                    : isEvaluated
                    ? 'border-transparent text-sky-300 hover:text-white cursor-pointer'
                    : canJump
                    ? 'border-transparent text-slate-200 hover:text-white cursor-pointer'
                    : 'border-transparent text-slate-500 cursor-default'
                }`}
              >
                {step.label}
              </button>
            );
          })}
        </nav>

        <div className="shrink-0">
          <button
            type="button"
            onClick={onRefresh}
            disabled={isLoading}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-sky-600 hover:bg-sky-500 disabled:bg-slate-700 disabled:text-slate-400 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Savollarni yangilash</span>
          </button>
        </div>
      </div>
    </header>
  );
}
