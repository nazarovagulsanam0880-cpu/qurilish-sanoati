import { useState } from 'react';
import { Award, CheckCircle2, AlertTriangle, XCircle, RefreshCw } from 'lucide-react';
import type { QuestionEvaluation } from '../types/simulator';

const EMBLEM_SRC = '/src/assets/images/geographer_rank_emblem_1795789166169.jpg';

interface SummaryScreenProps {
  missionTitle: string;
  evaluations: QuestionEvaluation[];
  totalScore: number;
  onRestart: () => void;
}

function getStudentRank(score: number): {
  title: string;
  description: string;
} {
  if (score >= 90) {
    return {
      title: 'Sanoat geografi eksperti',
      description:
        "Siz xomashyo bazasi, transport logistikasi, ekologiya va sanoat klasterlari qonuniyatlarini mukammal darajada tahlil qila olasiz.",
    };
  }
  if (score >= 70) {
    return {
      title: 'Iqtisodiy geografiya ustasi',
      description:
        "Qurilish materiallari sanoatini joylashtirish omillarini yaxshi tushunasiz. Ayrim logistika va resurs zanjirlariga yanada e'tibor bering.",
    };
  }
  if (score >= 50) {
    return {
      title: 'Yosh tahlilchi',
      description:
        "Asosiy tushunchalar shakllangan, biroq og'ir xomashyo tashish xarajatlari va bozor omillari o'rtasidagi bog'liqlikni mustahkamlash foydali bo'ladi.",
    };
  }
  return {
    title: "Boshlang'ich tadqiqotchi",
    description:
      "Yangi geografik ssenariylar bilan qayta mashq qilib, har bir topshiriqdagi tushuntirishlarni tahlil qilib ko'ring.",
  };
}

export function SummaryScreen({
  missionTitle,
  evaluations,
  totalScore,
  onRestart,
}: SummaryScreenProps) {
  const [emblemFailed, setEmblemFailed] = useState(false);
  const rank = getStudentRank(totalScore);

  const circumference = 2 * Math.PI * 44;
  const strokeOffset = circumference - (totalScore / 100) * circumference;

  return (
    <div className="space-y-6">
      <section className="bg-slate-900 text-white border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 max-w-2xl">
            <div className="w-24 h-24 rounded-2xl overflow-hidden bg-slate-800 border border-slate-700 shrink-0 flex items-center justify-center">
              {!emblemFailed ? (
                <img
                  src={EMBLEM_SRC}
                  alt="Geografiya darajasi nishoni"
                  referrerPolicy="no-referrer"
                  onError={() => setEmblemFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <Award className="w-10 h-10 text-amber-400" aria-hidden="true" />
              )}
            </div>

            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-sky-300">
                <span>Yakuniy tahlil</span>
                <span aria-hidden="true">·</span>
                <span className="text-slate-300">{missionTitle}</span>
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
                {rank.title}
              </h2>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                {rank.description}
              </p>
            </div>
          </div>

          <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-5 flex items-center gap-5 shrink-0">
            <div className="relative w-24 h-24 flex items-center justify-center shrink-0">
              <svg className="w-24 h-24 -rotate-90" viewBox="0 0 100 100" aria-hidden="true">
                <circle
                  cx="50"
                  cy="50"
                  r="44"
                  fill="none"
                  stroke="#1E293B"
                  strokeWidth="8"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="44"
                  fill="none"
                  stroke="url(#scoreGrad)"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeOffset}
                />
                <defs>
                  <linearGradient id="scoreGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#38BDF8" />
                    <stop offset="100%" stopColor="#FBBF24" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-mono text-2xl font-bold text-white tabular-nums">
                  {totalScore}
                </span>
                <span className="font-mono text-[11px] text-slate-400">100 dan</span>
              </div>
            </div>

            <div>
              <div className="text-xs font-medium text-slate-400">Umumiy natija</div>
              <div className="font-display text-lg font-semibold text-amber-400 mt-0.5 tabular-nums">
                {totalScore} / 100 ball
              </div>
              <div className="text-xs text-slate-400 mt-1">
                5 ta topshiriq yakuni
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 pt-6 border-t border-slate-800 flex flex-wrap items-center justify-between gap-4">
          <p className="text-sm text-slate-300">
            Har bir qayta o'yinda sun'iy intellekt mutlaqo yangi hudud va muammolar asosida 5 ta yangi topshiriq tuzadi.
          </p>
          <button
            type="button"
            onClick={onRestart}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-sky-600 hover:bg-sky-500 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900"
          >
            <RefreshCw className="w-4 h-4" aria-hidden="true" />
            <span>Yangi savollar bilan qayta o'ynash</span>
          </button>
        </div>
      </section>

      <section className="space-y-4">
        <h3 className="font-display text-lg font-semibold text-slate-900">
          Topshiriqlar bo'yicha batafsil tahlil
        </h3>

        <div className="space-y-4">
          {evaluations.map((ev, idx) => {
            const statusMeta = {
              correct: {
                label: "To'g'ri",
                Icon: CheckCircle2,
                color: 'text-emerald-700',
              },
              partial: {
                label: "Qisman to'g'ri",
                Icon: AlertTriangle,
                color: 'text-amber-700',
              },
              incorrect: {
                label: "Noto'g'ri",
                Icon: XCircle,
                color: 'text-red-700',
              },
            }[ev.status];
            const Icon = statusMeta.Icon;

            return (
              <article
                key={ev.questionId}
                className="bg-white border border-slate-200 rounded-xl p-5"
              >
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-3 border-b border-slate-100">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span className="font-mono tabular-nums">{idx + 1}-topshiriq</span>
                      <span aria-hidden="true">·</span>
                      <span>{ev.typeLabel}</span>
                    </div>
                    <h4 className="font-display text-base font-semibold text-slate-900 mt-0.5">
                      {ev.title}
                    </h4>
                  </div>

                  <div className="flex items-center gap-4 shrink-0">
                    <span className={`inline-flex items-center gap-1.5 text-sm font-medium ${statusMeta.color}`}>
                      <Icon className="w-4 h-4" aria-hidden="true" />
                      <span>{statusMeta.label}</span>
                    </span>
                    <span className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                      {ev.score} / {ev.maxScore} ball
                    </span>
                  </div>
                </div>

                <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                  <div>
                    <span className="text-xs font-medium text-slate-500 block">Sizning javobingiz</span>
                    <span className="text-slate-800">{ev.userSummary}</span>
                  </div>
                  <div>
                    <span className="text-xs font-medium text-slate-500 block">To'g'ri yechim</span>
                    <span className="text-slate-900 font-medium">{ev.correctSummary}</span>
                  </div>
                </div>

                <p className="mt-3 pt-3 border-t border-slate-100 text-sm text-slate-600 leading-relaxed">
                  <strong className="font-semibold text-slate-800">Geografik izoh: </strong>
                  {ev.explanation}
                </p>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
