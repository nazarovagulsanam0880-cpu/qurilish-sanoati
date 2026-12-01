import { useState } from 'react';
import { Layers } from 'lucide-react';

const BANNER_SRC = '/src/assets/images/industrial_geography_banner_1795789165775.jpg';

interface ProgressHudProps {
  currentQuestionNumber: number;
  totalQuestions: number;
  loadedQuestionsCount: number;
  currentScore: number;
  completedCount: number;
  missionTitle: string;
  regionContext: string;
  isPrefetchingRemaining: boolean;
}

export function ProgressHud({
  currentQuestionNumber,
  totalQuestions,
  loadedQuestionsCount,
  currentScore,
  completedCount,
  missionTitle,
  regionContext,
  isPrefetchingRemaining,
}: ProgressHudProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const progressPercent = Math.round((completedCount / totalQuestions) * 100);

  const statusText =
    loadedQuestionsCount >= totalQuestions
      ? 'Barcha 5 ta topshiriq tayyor'
      : isPrefetchingRemaining
      ? `${loadedQuestionsCount + 1}-topshiriq fonda tayyorlanmoqda (${loadedQuestionsCount}/${totalQuestions} tayyor)...`
      : `${loadedQuestionsCount}/${totalQuestions} topshiriq yuklangan`;

  return (
    <section
      aria-label="Simulyator ko'rsatkichlari"
      className="bg-slate-900 text-white border border-slate-800 rounded-2xl overflow-hidden mb-6 shadow-sm"
    >
      <div className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          <div className="hidden sm:block w-24 h-16 rounded-xl overflow-hidden bg-slate-800 border border-slate-700 shrink-0">
            {!imgFailed ? (
              <img
                src={BANNER_SRC}
                alt="Sanoat vodiysi manzarasi"
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-slate-500">
                <Layers className="w-6 h-6" aria-hidden="true" />
              </div>
            )}
          </div>

          <div className="min-w-0">
            <h1 className="font-display text-lg sm:text-xl font-semibold text-white truncate">
              {missionTitle}
            </h1>
            <p className="text-sm text-slate-300 mt-0.5 line-clamp-1">
              {regionContext}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-6 shrink-0 border-t lg:border-t-0 pt-3 lg:pt-0 border-slate-800">
          <div>
            <div className="text-xs font-medium text-slate-400">Topshiriq</div>
            <div className="font-mono text-lg font-semibold text-white tabular-nums">
              {currentQuestionNumber}/{totalQuestions}
            </div>
          </div>

          <div className="h-8 w-px bg-slate-700" aria-hidden="true" />

          <div>
            <div className="text-xs font-medium text-slate-400">Joriy ball</div>
            <div className="font-mono text-lg font-semibold text-amber-400 tabular-nums">
              {currentScore} / 100
            </div>
          </div>
        </div>
      </div>

      <div className="px-4 sm:px-5 pb-4">
        <div className="flex items-center justify-between text-xs text-slate-400 mb-1.5 gap-4">
          <span className="truncate">{statusText}</span>
          <span className="font-mono tabular-nums text-slate-300 shrink-0">{progressPercent}%</span>
        </div>
        <div
          className="h-2 w-full bg-slate-800 rounded-full overflow-hidden"
          role="progressbar"
          aria-valuenow={progressPercent}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="h-full bg-gradient-to-r from-sky-500 to-amber-400 transition-all duration-300 ease-out rounded-full"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>
    </section>
  );
}
