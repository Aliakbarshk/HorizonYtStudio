export enum View {
  DASHBOARD = 'DASHBOARD',
  TITLES = 'TITLES',
  SEO_DESCRIPTION = 'SEO_DESCRIPTION',
  THUMBNAIL = 'THUMBNAIL',
  TRENDS = 'TRENDS',
  ANALYZER = 'ANALYZER',
  IDEATION = 'IDEATION',
  CREATIVE_PARTNER = 'CREATIVE_PARTNER',
  LIVE_EXPERT = 'LIVE_EXPERT',
  SHORTS_LAB = 'SHORTS_LAB',
  TAG_LAB = 'TAG_LAB',
  SPEECH_LAB = 'SPEECH_LAB',
  VIRAL_MAX_POWER_MODE = 'VIRAL_MAX_POWER_MODE',
  TOPIC_RESEARCH = 'TOPIC_RESEARCH',
  SETTINGS = 'SETTINGS',
}

export interface ViralTitleResult {
  title: string;
  score: number;
  reasoning: string;
}

export interface SeoResult {
  optimizedDescription: string;
  tags: string[];
  keywords: string[];
}

export interface TrendResult {
  title: string;
  url: string;
  views: string;
  viralReason: string;
}

export interface ThumbnailState {
  generatedImage: string | null;
  isLoading: boolean;
  prompt: string;
}

export interface AnalysisResult {
  viralScore: number;
  hooks: string[];
  keywords: string[];
  explanation: string;
  audiencePersona: string;
  emotionalTriggers: string[];
  contentGap: string;
  titleAlternatives: string[];
  thumbnailStrategy: string;
}

export interface IdeationResult {
  title: string;
  description: string;
  strategy: string;
}

export interface ShortsPackage {
  titleDividers: string[];
  retentionHooks: string[];
  techStack: string[];
  hashtags: string[];
  suggestedTags: string[];
}

export interface MaxPowerPackage {
  titles: {
    text: string;
    score: number;
    reason: string;
  }[];
  description: string;
  keywordStrategy: {
    word: string;
    impact: string;
  }[];
  hookScript: string;
  thumbnailPrompt: string;
  viralProbability: number;
  engagementTriggers: {
    pinnedComment: string;
    communityPoll: string;
  };
}

export interface GodModePackage extends MaxPowerPackage {}

export interface VideoScript {
  content: string;
  isVoiceoverOptimized: boolean;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export type Theme = 'default' | 'neon' | 'midnight' | 'ocean';