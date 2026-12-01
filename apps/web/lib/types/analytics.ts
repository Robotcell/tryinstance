export interface OverviewMetrics {
  totalLeads: number;
  qualifiedLeads: number;
  dmsSent: number;
  replyRate: number;
  followersGained: number;
  dealsClosedCount: number;
  totalRevenue: number;
  averageDealSize: number;
  // Extended dynamic metrics
  aiFlowLeads?: number;
  humanLeads?: number;
  aiClosedDealsCount?: number;
  humanClosedDealsCount?: number;
  qualificationRate?: number;
  leadsChange?: number;
  qualifiedChange?: number;
  revenueChange?: number;
  dealsChange?: number;
  sparklineHistory?: {
    leads?: number[];
    qualified?: number[];
    revenue?: number[];
    deals?: number[];
    qualifiedLeads?: number[];
  };
}

export interface MetricSubBadge {
  icon?: "bot" | "user" | "target" | "briefcase" | "dollar";
  label: string;
}

export interface AnalyticsMetric {
  label: string;
  value: number | string;
  change: number;
  unit?: string;
  subValue?: string;
  subBadges?: MetricSubBadge[];
  sparklineData?: number[];
}

export interface FunnelMetrics {
  stages: {
    [key: string]: {
      count: number;
      percentage: number;
      conversionRate: number;
      averageTimeInStage: number; // in hours
    };
  };
  dropOffPoints: {
    fromStage: string;
    toStage: string;
    dropOffRate: number;
    count: number;
  }[];
}

export interface EngagementMetrics {
  messagesSent: number;
  messagesReceived: number;
  averageResponseTime: number; // in minutes
  conversationStarters: number;
  activeConversations: number;
  aiResponseRate: number;
  humanTakeoverRate: number;
}

export interface ConversionMetrics {
  leadToQualified: number;
  qualifiedToDemo: number;
  demoToProposal: number;
  proposalToClose: number;
  overallConversionRate: number;
  averageSalesCycleLength: number; // in days
}

export interface AutomationMetrics {
  totalExecutions: number;
  completedExecutions: number;
  failedExecutions: number;
  averageExecutionTime: number; // in minutes
  topPerformingAutomations: {
    name: string;
    executions: number;
    successRate: number;
  }[];
  triggerBreakdown: {
    [triggerType: string]: number;
  };
}

export interface RepPerformanceMetric {
  userId: string;
  name: string;
  email: string;
  role: string;
  openAssignedCount: number;
  archivedAssignedCount: number;
  dealsClosedCount: number;
  totalRevenue: number;
  averageResponseTimeMinutes: number;
}

export interface SalesChatMetrics {
  activeLeads: number;
  aiConversations: number;
  humanTakeovers: number;
  averageResponseTime: number;
  conversionRate: number;
  repPerformance?: RepPerformanceMetric[];
  topPerformingPrompts: {
    prompt: string;
    conversations: number;
    successRate: number;
  }[];
}

export interface TimeRange {
  start: Date;
  end: Date;
  period: 'day' | 'week' | 'month' | 'quarter' | 'year';
}

export interface ChartData {
  labels: string[];
  datasets: {
    label: string;
    data: number[];
    backgroundColor?: string;
    borderColor?: string;
    fill?: boolean;
  }[];
}

export interface AnalyticsFilter {
  timeRange: TimeRange;
  funnelStages?: string[];
  qualificationStatus?: 'all' | 'qualified' | 'unqualified';
  aiVsHuman?: 'all' | 'ai' | 'human';
}

export interface FollowUpAnalytics {
  totalFollowUps: number;
  pendingFollowUps: number;
  sentFollowUps: number;
  cancelledFollowUps: number;
  reengagementYield: number;
  breakdown: Array<{
    followUpNumber: number;
    count: number;
    sentCount: number;
    responseRate: number;
  }>;
}

export interface IntentAnalytics {
  vipCount: number;
  exitIntentCount: number;
  savedAfterExitCount: number;
  vipPipelineValue: number;
  avgVipResponseMinutes: number;
}

export interface OriginAttributionItem {
  automationId: string;
  name: string;
  folderName: string | null;
  folderColor: string | null;
  leadsCount: number;
  qualifiedCount: number;
  revenue: number;
  qualificationRate: number;
}


export interface AnalyticsData {
  overview: OverviewMetrics;
  funnel: FunnelMetrics;
  engagement: EngagementMetrics;
  conversion: ConversionMetrics;
  automation: AutomationMetrics;
  salesChat: SalesChatMetrics;
  timeRange: TimeRange;
  pipelineStages?: {
    stages: Array<{
      id: string;
      name: string;
      count: number;
      percentage: number;
      color: string;
    }>;
    totalLeads: number;
  };
  tagDistribution?: {
    tags: Array<{
      name: string;
      count: number;
      percentage: number;
      isConfigured: boolean;
    }>;
    totalLeads: number;
    totalTaggedProfiles: number;
  };
  dailyTrends: {
    dates: string[];
    leads: number[];
    aiConversations: number[];
    revenue?: number[];
    deals?: number[];
  };
  followUps?: FollowUpAnalytics;
  intents?: IntentAnalytics;
  originAttribution?: OriginAttributionItem[];
}