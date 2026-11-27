import { ArrowRight, CheckCircle2, XCircle, Pickaxe, TrainFront, Building2 } from 'lucide-react';
import type { ClusterMissionQuestion, ClusterOption } from '../../types/simulator';

interface ClusterMissionTaskProps {
  question: ClusterMissionQuestion;
  selectedRawId: string | null;
  selectedTransportId: string | null;
  selectedConsumerId: string | null;
  isSubmitted: boolean;
  onSelectPart: (part: 'rawId' | 'transportId' | 'consumerId', id: string) => void;
  onSubmit: () => void;
}

export function ClusterMissionTask({
  question,
  selectedRawId,
  selectedTransportId,
  selectedConsumerId,
  isSubmitted,
  onSelectPart,
  onSubmit,
}: ClusterMissionTaskProps) {
  const selectedRaw = question.rawOptions.find((o) => o.id === selectedRawId);
  const selectedTransport = question.transportOptions.find((o) => o.id === selectedTransportId);
  const selectedConsumer = question.consumerOptions.find((o) => o.id === selectedConsumerId);

  const isComplete = Boolean(selectedRawId && selectedTransportId && selectedConsumerId);

  const renderColumn = (
    title: string,
    stepNum: string,
    options: ClusterOption[],
    selectedId: string | null,
    correctId: string,
    partKey: 'rawId' | 'transportId' | 'consumerId'
  ) => (
    <div className="space-y-3">
      <div className="text-xs font-semibold text-slate-500 px-1">
        <span className="font-mono mr-1.5">{stepNum}.</span>
        {title}
      </div>

      <div className="space-y-2.5">
        {options.map((opt) => {
          const isSelected = selectedId === opt.id;
          const isCorrect = isSubmitted && opt.id === correctId;
          const isWrongSelected = isSubmitted && isSelected && opt.id !== correctId;

          let cardStyle = 'bg-white border-slate-200 hover:border-sky-300 hover:-translate-y-0.5';
          if (isCorrect) {
            cardStyle = 'bg-emerald-50/80 border-emerald-500';
          } else if (isWrongSelected) {
            cardStyle = 'bg-red-50/80 border-red-400';
          } else if (isSelected) {
            cardStyle = 'bg-sky-50 border-sky-700 ring-1 ring-sky-700';
          }

          return (
            <button
              key={opt.id}
              type="button"
              disabled={isSubmitted}
              onClick={() => onSelectPart(partKey, opt.id)}
              className={`w-full text-left border rounded-xl p-4 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 ${
                isSubmitted ? 'cursor-default' : 'cursor-pointer'
              } ${cardStyle}`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="font-display text-sm sm:text-base font-semibold text-slate-900">
                  {opt.label}
                </div>
                {isCorrect && (
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
                )}
                {isWrongSelected && (
                  <XCircle className="w-4 h-4 text-red-700 shrink-0 mt-0.5" aria-hidden="true" />
                )}
              </div>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">{opt.hint}</p>
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Live Visual Production Chain Blueprint */}
      <div className="bg-slate-900 text-white border border-slate-800 rounded-xl p-4 sm:p-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
          <span className="text-xs font-semibold text-sky-300">
            Yig'ilayotgan sanoat klasteri zanjiri
          </span>
          <span className="text-xs font-medium text-amber-300">
            Maqsad: {question.targetGoal}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-11 gap-2 items-center">
          <div
            className={`md:col-span-3 rounded-lg p-3 border ${
              selectedRaw
                ? 'bg-slate-800 border-sky-500/70'
                : 'bg-slate-950/60 border-slate-800'
            }`}
          >
            <div className="flex items-center gap-1.5 text-xs text-slate-400">
              <Pickaxe className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
              <span>1. Xomashyo</span>
            </div>
            <div className="text-sm font-semibold text-white mt-1 truncate">
              {selectedRaw ? selectedRaw.label : 'Tanlanmagan'}
            </div>
          </div>

          <div className="hidden md:flex md:col-span-1 justify-center text-sky-400">
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </div>

          <div
            className={`md:col-span-3 rounded-lg p-3 border ${
              selectedTransport
                ? 'bg-slate-800 border-sky-500/70'
                : 'bg-slate-950/60 border-slate-800'
            }`}
          >
            <div className="flex items-center gap-1.5 text-xs text-slate-400">
              <TrainFront className="w-3.5 h-3.5 text-sky-400" aria-hidden="true" />
              <span>2. Transport</span>
            </div>
            <div className="text-sm font-semibold text-white mt-1 truncate">
              {selectedTransport ? selectedTransport.label : 'Tanlanmagan'}
            </div>
          </div>

          <div className="hidden md:flex md:col-span-1 justify-center text-sky-400">
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </div>

          <div
            className={`md:col-span-3 rounded-lg p-3 border ${
              selectedConsumer
                ? 'bg-slate-800 border-sky-500/70'
                : 'bg-slate-950/60 border-slate-800'
            }`}
          >
            <div className="flex items-center gap-1.5 text-xs text-slate-400">
              <Building2 className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
              <span>3. Iste'molchi</span>
            </div>
            <div className="text-sm font-semibold text-white mt-1 truncate">
              {selectedConsumer ? selectedConsumer.label : 'Tanlanmagan'}
            </div>
          </div>
        </div>
      </div>

      {/* 3-Column Parameter Selectors */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {renderColumn(
          'Xomashyo bazasi',
          '01',
          question.rawOptions,
          selectedRawId,
          question.correctCombo.rawId,
          'rawId'
        )}
        {renderColumn(
          'Transport va logistika',
          '02',
          question.transportOptions,
          selectedTransportId,
          question.correctCombo.transportId,
          'transportId'
        )}
        {renderColumn(
          "Asosiy iste'molchi",
          '03',
          question.consumerOptions,
          selectedConsumerId,
          question.correctCombo.consumerId,
          'consumerId'
        )}
      </div>

      {!isSubmitted && (
        <div className="flex justify-end">
          <button
            type="button"
            disabled={!isComplete}
            onClick={onSubmit}
            className="px-6 py-3 text-sm font-semibold text-white bg-sky-700 hover:bg-sky-800 disabled:bg-slate-200 disabled:text-slate-400 rounded-lg transition-colors duration-150 cursor-pointer disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-2"
          >
            Klaster zanjirini tekshirish
          </button>
        </div>
      )}
    </div>
  );
}
