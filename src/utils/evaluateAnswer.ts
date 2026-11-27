import type {
  SimulatorQuestion,
  UserAnswerPayload,
  QuestionEvaluation,
} from '../types/simulator';

export function evaluateQuestionAnswer(
  question: SimulatorQuestion,
  answer: UserAnswerPayload
): QuestionEvaluation {
  if (question.type === 'factory_location' && answer.type === 'factory_location') {
    const selectedZone = question.zones.find((z) => z.id === answer.zoneId);
    const correctZone = question.zones.find((z) => z.id === question.correctZoneId);
    const isCorrect = answer.zoneId === question.correctZoneId;
    const isPartial = answer.zoneId === question.partialZoneId;
    const score = isCorrect ? 20 : isPartial ? 10 : 0;

    return {
      questionId: question.id,
      questionType: question.type,
      typeLabel: question.typeLabel,
      title: question.title,
      score,
      maxScore: 20,
      status: isCorrect ? 'correct' : isPartial ? 'partial' : 'incorrect',
      userSummary: selectedZone ? `${selectedZone.id}-hudud: ${selectedZone.name}` : 'Tanlanmagan',
      correctSummary: correctZone ? `${correctZone.id}-hudud: ${correctZone.name}` : question.correctZoneId,
      explanation: question.explanation,
    };
  }

  if (question.type === 'chain_matching' && answer.type === 'chain_matching') {
    let correctCount = 0;
    for (const pair of question.pairs) {
      if (answer.matches[pair.id] === pair.id) {
        correctCount += 1;
      }
    }
    const score = correctCount * 5;
    const status = correctCount === 4 ? 'correct' : correctCount > 0 ? 'partial' : 'incorrect';

    const userSummary = `${correctCount} / ${question.pairs.length} juftlik to'g'ri bog'landi`;
    const correctSummary = question.pairs
      .map((p) => `${p.rawMaterial} → ${p.product}`)
      .join('; ');

    return {
      questionId: question.id,
      questionType: question.type,
      typeLabel: question.typeLabel,
      title: question.title,
      score,
      maxScore: 20,
      status,
      userSummary,
      correctSummary,
      explanation: question.explanation,
    };
  }

  if (question.type === 'odd_factor_out' && answer.type === 'odd_factor_out') {
    const selectedFactor = question.factors.find((f) => f.id === answer.factorId);
    const oddFactor = question.factors.find((f) => f.id === question.oddFactorId);
    const isCorrect = answer.factorId === question.oddFactorId;

    return {
      questionId: question.id,
      questionType: question.type,
      typeLabel: question.typeLabel,
      title: question.title,
      score: isCorrect ? 20 : 0,
      maxScore: 20,
      status: isCorrect ? 'correct' : 'incorrect',
      userSummary: selectedFactor ? selectedFactor.label : 'Tanlanmagan',
      correctSummary: oddFactor ? oddFactor.label : question.oddFactorId,
      explanation: question.explanation,
    };
  }

  if (question.type === 'logistics_case' && answer.type === 'logistics_case') {
    const selectedSol = question.solutions.find((s) => s.id === answer.solutionId);
    const correctSol = question.solutions.find((s) => s.id === question.correctSolutionId);
    const isCorrect = answer.solutionId === question.correctSolutionId;
    const isPartial = answer.solutionId === question.partialSolutionId;
    const score = isCorrect ? 20 : isPartial ? 10 : 0;

    return {
      questionId: question.id,
      questionType: question.type,
      typeLabel: question.typeLabel,
      title: question.title,
      score,
      maxScore: 20,
      status: isCorrect ? 'correct' : isPartial ? 'partial' : 'incorrect',
      userSummary: selectedSol ? selectedSol.title : 'Tanlanmagan',
      correctSummary: correctSol ? correctSol.title : question.correctSolutionId,
      explanation: question.explanation,
    };
  }

  if (question.type === 'cluster_mission' && answer.type === 'cluster_mission') {
    let correctParts = 0;
    if (answer.rawId === question.correctCombo.rawId) correctParts += 1;
    if (answer.transportId === question.correctCombo.transportId) correctParts += 1;
    if (answer.consumerId === question.correctCombo.consumerId) correctParts += 1;

    const scoreMap: Record<number, number> = { 0: 0, 1: 7, 2: 13, 3: 20 };
    const score = scoreMap[correctParts] ?? 0;
    const status = correctParts === 3 ? 'correct' : correctParts > 0 ? 'partial' : 'incorrect';

    const userRaw = question.rawOptions.find((o) => o.id === answer.rawId)?.label ?? '—';
    const userTr = question.transportOptions.find((o) => o.id === answer.transportId)?.label ?? '—';
    const userCons = question.consumerOptions.find((o) => o.id === answer.consumerId)?.label ?? '—';

    const corrRaw = question.rawOptions.find((o) => o.id === question.correctCombo.rawId)?.label ?? '';
    const corrTr =
      question.transportOptions.find((o) => o.id === question.correctCombo.transportId)?.label ?? '';
    const corrCons =
      question.consumerOptions.find((o) => o.id === question.correctCombo.consumerId)?.label ?? '';

    return {
      questionId: question.id,
      questionType: question.type,
      typeLabel: question.typeLabel,
      title: question.title,
      score,
      maxScore: 20,
      status,
      userSummary: `${userRaw} → ${userTr} → ${userCons}`,
      correctSummary: `${corrRaw} → ${corrTr} → ${corrCons}`,
      explanation: question.explanation,
    };
  }

  return {
    questionId: question.id,
    questionType: question.type,
    typeLabel: question.typeLabel,
    title: question.title,
    score: 0,
    maxScore: 20,
    status: 'incorrect',
    userSummary: 'Tanlanmagan',
    correctSummary: '',
    explanation: question.explanation,
  };
}
