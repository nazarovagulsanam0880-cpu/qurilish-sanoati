export type QuestionType =
  | 'factory_location'
  | 'chain_matching'
  | 'odd_factor_out'
  | 'logistics_case'
  | 'cluster_mission';

export interface MapFeatures {
  mountainLabel: string;
  riverLabel: string;
  railwayLabel: string;
  quarryLabel: string;
  cityLabel: string;
  powerLabel: string;
}

export interface FactoryZone {
  id: 'A' | 'B' | 'C' | 'D';
  name: string;
  x: number;
  y: number;
  rawMaterialAccess: string;
  transportAccess: string;
  energyAndMarket: string;
  riskNote: string;
}

export interface FactoryLocationQuestion {
  id: string;
  type: 'factory_location';
  typeLabel: string;
  title: string;
  scenario: string;
  factoryType: string;
  mapFeatures: MapFeatures;
  zones: FactoryZone[];
  correctZoneId: 'A' | 'B' | 'C' | 'D';
  partialZoneId: 'A' | 'B' | 'C' | 'D';
  explanation: string;
}

export interface ChainPair {
  id: string;
  rawMaterial: string;
  rawDetail: string;
  product: string;
  productDetail: string;
}

export interface ChainMatchingQuestion {
  id: string;
  type: 'chain_matching';
  typeLabel: string;
  title: string;
  scenario: string;
  pairs: ChainPair[];
  shuffledProducts: Array<{ id: string; product: string; productDetail: string }>;
  explanation: string;
}

export interface LocationFactor {
  id: string;
  label: string;
  category: string;
  description: string;
}

export interface OddFactorOutQuestion {
  id: string;
  type: 'odd_factor_out';
  typeLabel: string;
  title: string;
  scenario: string;
  targetIndustry: string;
  factors: LocationFactor[];
  oddFactorId: string;
  explanation: string;
}

export interface CaseMetric {
  label: string;
  value: string;
}

export interface CaseSolution {
  id: string;
  title: string;
  description: string;
}

export interface LogisticsCaseQuestion {
  id: string;
  type: 'logistics_case';
  typeLabel: string;
  title: string;
  scenario: string;
  metrics: CaseMetric[];
  solutions: CaseSolution[];
  correctSolutionId: string;
  partialSolutionId: string;
  explanation: string;
}

export interface ClusterOption {
  id: string;
  label: string;
  hint: string;
}

export interface ClusterMissionQuestion {
  id: string;
  type: 'cluster_mission';
  typeLabel: string;
  title: string;
  scenario: string;
  targetGoal: string;
  rawOptions: ClusterOption[];
  transportOptions: ClusterOption[];
  consumerOptions: ClusterOption[];
  correctCombo: {
    rawId: string;
    transportId: string;
    consumerId: string;
  };
  explanation: string;
}

export type SimulatorQuestion =
  | FactoryLocationQuestion
  | ChainMatchingQuestion
  | OddFactorOutQuestion
  | LogisticsCaseQuestion
  | ClusterMissionQuestion;

export interface MissionBundle {
  missionId: string;
  missionTitle: string;
  regionContext: string;
  questions: SimulatorQuestion[];
}

export type AnswerStatus = 'correct' | 'partial' | 'incorrect';

export interface QuestionEvaluation {
  questionId: string;
  questionType: QuestionType;
  typeLabel: string;
  title: string;
  score: number;
  maxScore: 20;
  status: AnswerStatus;
  userSummary: string;
  correctSummary: string;
  explanation: string;
}

export type UserAnswerPayload =
  | { type: 'factory_location'; zoneId: 'A' | 'B' | 'C' | 'D' | null }
  | { type: 'chain_matching'; matches: Record<string, string> }
  | { type: 'odd_factor_out'; factorId: string | null }
  | { type: 'logistics_case'; solutionId: string | null }
  | {
      type: 'cluster_mission';
      rawId: string | null;
      transportId: string | null;
      consumerId: string | null;
    };
