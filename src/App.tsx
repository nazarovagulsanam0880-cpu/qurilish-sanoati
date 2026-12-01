import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AlertCircle, RefreshCw, Compass } from 'lucide-react';
import type {
  MissionBundle,
  QuestionEvaluation,
  SimulatorQuestion,
  UserAnswerPayload,
} from './types/simulator';
import { evaluateQuestionAnswer } from './utils/evaluateAnswer';
import { TopBar } from './components/TopBar';
import { ProgressHud } from './components/ProgressHud';
import { LoadingStage } from './components/LoadingStage';
import { FeedbackPanel } from './components/FeedbackPanel';
import { SummaryScreen } from './components/SummaryScreen';
import { FactoryLocationTask } from './components/questions/FactoryLocationTask';
import { ChainMatchingTask } from './components/questions/ChainMatchingTask';
import { OddFactorTask } from './components/questions/OddFactorTask';
import { LogisticsCaseTask } from './components/questions/LogisticsCaseTask';
import { ClusterMissionTask } from './components/questions/ClusterMissionTask';

type AppPhase = 'loading' | 'playing' | 'summary' | 'error';

function createInitialAnswer(question: SimulatorQuestion): UserAnswerPayload {
  switch (question.type) {
    case 'factory_location':
      return { type: 'factory_location', zoneId: null };
    case 'chain_matching':
      return { type: 'chain_matching', matches: {} };
    case 'odd_factor_out':
      return { type: 'odd_factor_out', factorId: null };
    case 'logistics_case':
      return { type: 'logistics_case', solutionId: null };
    case 'cluster_mission':
      return {
        type: 'cluster_mission',
        rawId: null,
        transportId: null,
        consumerId: null,
      };
  }
}

export default function App() {
  const [phase, setPhase] = useState<AppPhase>('loading');
  const [mission, setMission] = useState<MissionBundle | null>(null);
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, UserAnswerPayload>>({});
  const [evaluations, setEvaluations] = useState<Record<string, QuestionEvaluation>>({});
  const [isPrefetchingRemaining, setIsPrefetchingRemaining] = useState(false);
  const [failedStep, setFailedStep] = useState<number | null>(null);
  const [remainingError, setRemainingError] = useState<string>('');

  const previousTitlesRef = useRef<string[]>([]);
  const activeRunIdRef = useRef(0);

  const loadSequentialSteps = useCallback(
    async (
      runId: number,
      startStep: number,
      missionTitle: string,
      regionContext: string
    ) => {
      setIsPrefetchingRemaining(true);
      setFailedStep(null);
      setRemainingError('');

      for (let step = startStep; step <= 5; step += 1) {
        if (activeRunIdRef.current !== runId) return;

        try {
          const resp = await fetch('/api/mission/question', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              step,
              missionTitle,
              regionContext,
              previousTitles: previousTitlesRef.current.slice(-8),
            }),
          });
          const data = await resp.json();

          if (!resp.ok || !data?.question) {
            throw new Error(
              data?.message || `${step}-topshiriqni yuklashda xatolik yuz berdi.`
            );
          }
          if (activeRunIdRef.current !== runId) return;

          const q = data.question as SimulatorQuestion;
          setMission((prev) => {
            if (!prev) return prev;
            if (prev.questions.some((item) => item.id === q.id)) return prev;
            return {
              ...prev,
              questions: [...prev.questions, q],
            };
          });
          setAnswers((prev) => {
            if (prev[q.id]) return prev;
            return {
              ...prev,
              [q.id]: createInitialAnswer(q),
            };
          });
          previousTitlesRef.current = [
            ...previousTitlesRef.current,
            q.title,
          ].slice(-12);
        } catch (err: unknown) {
          if (activeRunIdRef.current !== runId) return;
          const msg =
            err instanceof Error
              ? err.message
              : `${step}-topshiriqni yuklashda xatolik yuz berdi.`;
          setFailedStep(step);
          setRemainingError(msg);
          setIsPrefetchingRemaining(false);
          return;
        }
      }

      if (activeRunIdRef.current === runId) {
        setIsPrefetchingRemaining(false);
      }
    },
    []
  );

  const loadMission = useCallback(async () => {
    const runId = activeRunIdRef.current + 1;
    activeRunIdRef.current = runId;

    setPhase('loading');
    setErrorMessage('');
    setRemainingError('');
    setFailedStep(null);
    setCurrentIndex(0);
    setAnswers({});
    setEvaluations({});
    setIsPrefetchingRemaining(false);

    try {
      const avoidSnapshot = previousTitlesRef.current.slice(-8);
      const response = await fetch('/api/mission/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          previousTitles: avoidSnapshot,
        }),
      });

      const payload = await response.json();

      if (!response.ok) {
        throw new Error(
          payload?.message || "Savollarni yuklashda kutilmagan xatolik yuz berdi."
        );
      }

      if (activeRunIdRef.current !== runId) return;

      const firstQuestion = payload.firstQuestion as SimulatorQuestion;
      const bundle: MissionBundle = {
        missionId: payload.missionId,
        missionTitle: payload.missionTitle,
        regionContext: payload.regionContext,
        questions: [firstQuestion],
      };

      previousTitlesRef.current = [
        ...previousTitlesRef.current,
        bundle.missionTitle,
        firstQuestion.title,
      ].slice(-12);

      setMission(bundle);
      setAnswers({
        [firstQuestion.id]: createInitialAnswer(firstQuestion),
      });
      setPhase('playing');

      // Immediately preload Q2, then Q3, Q4, Q5 sequentially in background
      loadSequentialSteps(
        runId,
        2,
        bundle.missionTitle,
        bundle.regionContext
      );
    } catch (err: unknown) {
      if (activeRunIdRef.current !== runId) return;
      const msg =
        err instanceof Error
          ? err.message
          : "Server bilan bog'lanishda xatolik yuz berdi.";
      setErrorMessage(msg);
      setPhase('error');
    }
  }, [loadSequentialSteps]);

  useEffect(() => {
    loadMission();
  }, [loadMission]);

  const questions = mission?.questions ?? [];
  const currentQuestion = questions[currentIndex] ?? null;
  const evaluationList = questions
    .map((q) => evaluations[q.id])
    .filter((ev): ev is QuestionEvaluation => Boolean(ev));

  const totalScore = evaluationList.reduce((acc, item) => acc + item.score, 0);

  const handleSubmitCurrent = () => {
    if (!currentQuestion) return;
    const userAnswer = answers[currentQuestion.id];
    if (!userAnswer) return;

    const evaluation = evaluateQuestionAnswer(currentQuestion, userAnswer);
    setEvaluations((prev) => ({
      ...prev,
      [currentQuestion.id]: evaluation,
    }));
  };

  const handleNext = () => {
    if (currentIndex < 4) {
      setCurrentIndex((prev) => prev + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      setPhase('summary');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const currentEvaluation = currentQuestion ? evaluations[currentQuestion.id] : undefined;
  const currentAnswer = currentQuestion ? answers[currentQuestion.id] : undefined;
  const waitingForNextQuestion =
    phase === 'playing' && !currentQuestion && isPrefetchingRemaining;

  return (
    <div id="top" className="min-h-screen flex flex-col bg-[#F1F4F7] cartographic-grid text-slate-900">
      <TopBar
        questions={questions}
        currentIndex={currentIndex}
        evaluations={evaluationList}
        isLoading={phase === 'loading'}
        isSummary={phase === 'summary'}
        onRefresh={loadMission}
        onJumpToQuestion={(idx) => {
          setCurrentIndex(idx);
          setPhase('playing');
        }}
      />

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {phase === 'loading' && <LoadingStage />}

        {phase === 'error' && (
          <div className="max-w-xl mx-auto my-12 bg-white border border-red-200 rounded-2xl p-6 sm:p-8 text-center shadow-sm">
            <AlertCircle className="w-10 h-10 text-red-600 mx-auto mb-4" aria-hidden="true" />
            <h2 className="font-display text-xl font-semibold text-slate-900">
              Ma'lumotlarni yuklab bo'lmadi
            </h2>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
              {errorMessage}
            </p>
            <button
              type="button"
              onClick={loadMission}
              className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-sky-700 hover:bg-sky-800 rounded-lg transition-colors cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
              <span>Qayta urinish</span>
            </button>
          </div>
        )}

        {phase === 'playing' && mission && (
          <div>
            <ProgressHud
              currentQuestionNumber={currentIndex + 1}
              totalQuestions={5}
              loadedQuestionsCount={questions.length}
              currentScore={totalScore}
              completedCount={evaluationList.length}
              missionTitle={mission.missionTitle}
              regionContext={mission.regionContext}
              isPrefetchingRemaining={isPrefetchingRemaining}
            />

            {waitingForNextQuestion && (
              <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center">
                <Compass className="w-9 h-9 text-sky-700 animate-spin mx-auto mb-3" aria-hidden="true" />
                <h2 className="font-display text-lg font-semibold text-slate-900">
                  {currentIndex + 1}-topshiriq tayyorlanmoqda...
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  Bir necha soniyadan so'ng avtomatik ochiladi.
                </p>
              </div>
            )}

            {!currentQuestion && !isPrefetchingRemaining && remainingError && failedStep && (
              <div className="bg-white border border-red-200 rounded-2xl p-8 text-center">
                <AlertCircle className="w-9 h-9 text-red-600 mx-auto mb-3" aria-hidden="true" />
                <p className="text-sm text-slate-700">{remainingError}</p>
                <button
                  type="button"
                  onClick={() =>
                    loadSequentialSteps(
                      activeRunIdRef.current,
                      failedStep,
                      mission.missionTitle,
                      mission.regionContext
                    )
                  }
                  className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-sky-700 hover:bg-sky-800 rounded-lg transition-colors cursor-pointer"
                >
                  <RefreshCw className="w-4 h-4" aria-hidden="true" />
                  <span>{failedStep}-topshiriqni qayta yuklash</span>
                </button>
              </div>
            )}

            {currentQuestion && currentAnswer && (
              <AnimatePresence mode="wait">
                <motion.section
                  key={currentQuestion.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-7 shadow-sm"
                >
                  <div className="pb-5 mb-6 border-b border-slate-100">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500">
                      <span className="font-mono tabular-nums text-sky-700 font-semibold">
                        {currentIndex + 1}-topshiriq
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{currentQuestion.typeLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">Maksimal 20 ball</span>
                    </div>

                    <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 mt-2 [text-wrap:balance]">
                      {currentQuestion.title}
                    </h2>
                    <p className="text-sm sm:text-base text-slate-600 mt-2 leading-relaxed max-w-4xl">
                      {currentQuestion.scenario}
                    </p>
                  </div>

                  {currentQuestion.type === 'factory_location' &&
                    currentAnswer.type === 'factory_location' && (
                      <FactoryLocationTask
                        question={currentQuestion}
                        selectedZoneId={currentAnswer.zoneId}
                        isSubmitted={Boolean(currentEvaluation)}
                        onSelect={(zoneId) =>
                          setAnswers((prev) => ({
                            ...prev,
                            [currentQuestion.id]: { type: 'factory_location', zoneId },
                          }))
                        }
                        onSubmit={handleSubmitCurrent}
                      />
                    )}

                  {currentQuestion.type === 'chain_matching' &&
                    currentAnswer.type === 'chain_matching' && (
                      <ChainMatchingTask
                        question={currentQuestion}
                        matches={currentAnswer.matches}
                        isSubmitted={Boolean(currentEvaluation)}
                        onUpdateMatches={(matches) =>
                          setAnswers((prev) => ({
                            ...prev,
                            [currentQuestion.id]: { type: 'chain_matching', matches },
                          }))
                        }
                        onSubmit={handleSubmitCurrent}
                      />
                    )}

                  {currentQuestion.type === 'odd_factor_out' &&
                    currentAnswer.type === 'odd_factor_out' && (
                      <OddFactorTask
                        question={currentQuestion}
                        selectedFactorId={currentAnswer.factorId}
                        isSubmitted={Boolean(currentEvaluation)}
                        onSelect={(factorId) =>
                          setAnswers((prev) => ({
                            ...prev,
                            [currentQuestion.id]: { type: 'odd_factor_out', factorId },
                          }))
                        }
                        onSubmit={handleSubmitCurrent}
                      />
                    )}

                  {currentQuestion.type === 'logistics_case' &&
                    currentAnswer.type === 'logistics_case' && (
                      <LogisticsCaseTask
                        question={currentQuestion}
                        selectedSolutionId={currentAnswer.solutionId}
                        isSubmitted={Boolean(currentEvaluation)}
                        onSelect={(solutionId) =>
                          setAnswers((prev) => ({
                            ...prev,
                            [currentQuestion.id]: { type: 'logistics_case', solutionId },
                          }))
                        }
                        onSubmit={handleSubmitCurrent}
                      />
                    )}

                  {currentQuestion.type === 'cluster_mission' &&
                    currentAnswer.type === 'cluster_mission' && (
                      <ClusterMissionTask
                        question={currentQuestion}
                        selectedRawId={currentAnswer.rawId}
                        selectedTransportId={currentAnswer.transportId}
                        selectedConsumerId={currentAnswer.consumerId}
                        isSubmitted={Boolean(currentEvaluation)}
                        onSelectPart={(part, id) =>
                          setAnswers((prev) => {
                            const existing = prev[currentQuestion.id];
                            if (!existing || existing.type !== 'cluster_mission') return prev;
                            return {
                              ...prev,
                              [currentQuestion.id]: {
                                ...existing,
                                [part]: id,
                              },
                            };
                          })
                        }
                        onSubmit={handleSubmitCurrent}
                      />
                    )}

                  {currentEvaluation && (
                    <FeedbackPanel
                      evaluation={currentEvaluation}
                      isLastQuestion={currentIndex === 4}
                      onNext={handleNext}
                    />
                  )}
                </motion.section>
              </AnimatePresence>
            )}
          </div>
        )}

        {phase === 'summary' && mission && (
          <SummaryScreen
            missionTitle={mission.missionTitle}
            evaluations={evaluationList}
            totalScore={totalScore}
            onRestart={loadMission}
          />
        )}
      </main>
    </div>
  );
}
