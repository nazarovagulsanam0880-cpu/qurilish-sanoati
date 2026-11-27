import { useEffect, useState } from 'react';
import { Compass, Layers } from 'lucide-react';

const BANNER_SRC = '/src/assets/images/industrial_geography_banner_1795789165775.jpg';

const LOADING_STEPS = [
  {
    text: 'AI geografik vaziyatlarni modellashtirmoqda...',
    subtext: "Xomashyo konlari, temir yo'llar va sanoat nuqtalari xaritaga tushirilmoqda",
  },
  {
    text: 'Birinchi topshiriq deyarli tayyor...',
    subtext: "Zavod joylashuvi va iqtisodiy mezonlar tekshirilmoqda",
  },
];

export function LoadingStage() {
  const [stepIdx, setStepIdx] = useState(0);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setStepIdx((prev) => (prev + 1) % LOADING_STEPS.length);
    }, 1500);
    return () => window.clearInterval(timer);
  }, []);

  const current = LOADING_STEPS[stepIdx];

  return (
    <div className="max-w-3xl mx-auto my-6 sm:my-10 bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-lg">
      <div className="relative h-64 sm:h-80 w-full bg-gradient-to-br from-slate-900 via-sky-950 to-slate-900">
        {!imgFailed ? (
          <img
            src={BANNER_SRC}
            alt="Qurilish materiallari sanoati vodiysi"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-sky-400/30">
            <Layers className="w-24 h-24" aria-hidden="true" />
          </div>
        )}
        <div
          className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/65 to-slate-900/20"
          aria-hidden="true"
        />

        <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8 text-white">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-sky-600/25 border border-sky-400/40 flex items-center justify-center shrink-0">
              <Compass className="w-5 h-5 text-amber-400 animate-spin" aria-hidden="true" />
            </div>
            <div className="text-xs font-medium text-sky-200">
              Qurilish materiallari sanoati · Geografik simulyator
            </div>
          </div>

          <h2 className="font-display text-xl sm:text-2xl font-bold text-white [text-wrap:balance]">
            {current.text}
          </h2>
          <p className="text-sm text-slate-300 mt-1.5 max-w-xl">
            {current.subtext}
          </p>
        </div>
      </div>

      <div className="px-6 sm:px-8 py-4 bg-slate-950 border-t border-slate-800 flex items-center justify-between gap-4">
        <div className="flex-1 h-1.5 bg-slate-800 rounded-full overflow-hidden">
          <div className="h-full w-2/3 bg-gradient-to-r from-sky-500 to-amber-400 rounded-full animate-pulse" />
        </div>
        <span className="font-mono text-xs text-slate-400 shrink-0">
          Tezkor AI yuklash
        </span>
      </div>
    </div>
  );
}
