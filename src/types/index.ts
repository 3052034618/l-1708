export type TaskStatus =
  | 'pending_verify'
  | 'grid_generation'
  | 'hydro_calculation'
  | 'salinity_evolution'
  | 'sediment_transport'
  | 'deposition_assessment'
  | 'completed'
  | 'exception'
  | 'pending_approval_1'
  | 'pending_approval_2'
  | 'approved'
  | 'rejected';

export type WarningLevel = 'info' | 'warning' | 'danger' | 'critical';

export type WarningType = 'salinity' | 'sediment' | 'calculation' | 'system';

export type UserRole = 'engineer' | 'reviewer' | 'chief_scientist' | 'admin';

export type ApprovalLevel = 1 | 2;

export type ApprovalStatus = 'pending' | 'approved' | 'rejected';

export type RecommendationType = 'upstream_dispatch' | 'dredging_sequence';

export interface User {
  id: string;
  username: string;
  name: string;
  role: UserRole;
  email: string;
  avatar?: string;
  createdAt: string;
}

export interface Estuary {
  id: string;
  name: string;
  location: string;
  description: string;
  thresholdSalinity: number;
  thresholdSediment: number;
  isPaused?: boolean;
  pauseReason?: string;
}

export interface TaskParams {
  id: string;
  taskId: string;
  boundaryConditions: {
    upstreamFlow: number;
    tidalRange: number;
    tidalType: string;
    seaLevel: number;
    windSpeed: number;
    windDirection: number;
  };
  sedimentParams: {
    sedimentConcentration: number;
    medianGrainSize: number;
    settlingVelocity: number;
    erosionCoefficient: number;
    depositionCoefficient: number;
  };
  gridConfig: {
    gridSize: string;
    resolution: number;
    boundaryLayers: number;
  };
  hydroConfig: {
    calculationDuration: number;
    timeStep: number;
    turbulenceModel: string;
  };
}

export interface Task {
  id: string;
  estuaryId: string;
  estuaryName: string;
  name: string;
  status: TaskStatus;
  creatorId: string;
  creatorName: string;
  createdAt: string;
  updatedAt: string;
  progress: number;
  priority: 'low' | 'medium' | 'high';
  description?: string;
  params?: TaskParams;
  deviationCount?: number;
}

export interface Warning {
  id: string;
  taskId: string;
  taskName: string;
  type: WarningType;
  level: WarningLevel;
  message: string;
  status: 'unhandled' | 'handling' | 'resolved';
  createdAt: string;
  handlerId?: string;
  handlerName?: string;
  handledAt?: string;
  handlingNote?: string;
  adjustmentType?: 'runoff' | 'dredging';
  adjustmentDetail?: string;
}

export interface CalculationResult {
  id: string;
  taskId: string;
  stage: string;
  data: {
    salinityDistribution?: number[][];
    sedimentDistribution?: number[][];
    depositionThickness?: number[][];
    saltWedges?: SaltWedgePosition[];
    depositionRate?: number;
  };
  createdAt: string;
}

export interface SaltWedgePosition {
  timestamp: number;
  distance: number;
  depth: number;
  salinity: number;
  velocity: number;
}

export interface Approval {
  id: string;
  taskId: string;
  taskName: string;
  approverId: string;
  approverName: string;
  level: ApprovalLevel;
  status: ApprovalStatus;
  opinion: string;
  createdAt: string;
  handledAt?: string;
}

export interface Recommendation {
  id: string;
  taskId: string;
  type: RecommendationType;
  name: string;
  description: string;
  plan: {
    upstreamFlow?: number;
    schedulingTime?: string;
    dredgingLocation?: string;
    dredgingDepth?: number;
    dredgingVolume?: number;
    sequence?: string[];
  };
  confidence: number;
  expectedEffect: {
    depositionReduction: number;
    costSaving: number;
    environmentalImpact: string;
  };
  status: 'pending' | 'applied' | 'rejected';
  createdAt: string;
}

export interface Report {
  id: string;
  taskId: string;
  taskName: string;
  estuaryName: string;
  type: string;
  status?: 'ready' | 'generating' | 'failed';
  size?: string;
  pdfUrl?: string;
  exportConfig: {
    includeSalinity: boolean;
    includeSediment: boolean;
    includeDeposition: boolean;
    tidalType: string;
    flowRate: number;
  };
  createdAt: string;
}

export interface OperationLog {
  id: string;
  taskId?: string;
  userId: string;
  userName: string;
  action: string;
  detail: string;
  createdAt: string;
  ip?: string;
}

export interface DashboardStats {
  totalTasks: number;
  runningTasks: number;
  completedTasks: number;
  todayWarnings: number;
  completionRate: number;
  convergenceCount: number;
  avgCalculationTime: number;
  pendingApprovals: number;
}

export interface DailyStats {
  date: string;
  tasksCreated: number;
  tasksCompleted: number;
  warningsCount: number;
  convergenceCount: number;
  completionRate: number;
}
