export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  summary: string;
  category: 'Decision Science' | 'High Performance' | 'Leadership Psychology' | 'Mindset & Resilience';
  readTime: string;
  date: string;
  author: string;
  authorRole: string;
  content: string;
  isPremium?: boolean;
  likes: number;
  views: number;
}

export type PsychologyTopic = 
  | 'Decision Fatigue' 
  | 'Imposter Syndrome' 
  | 'Co-Founder Friction' 
  | 'Burnout & Boundaries' 
  | 'Performance Anxiety' 
  | 'Team Psychological Safety';

export interface DailyInsightRequest {
  topic: PsychologyTopic;
  customContext?: string;
}

export interface DailyInsightResponse {
  insight: string;
  actionSteps: string[];
  reflectionPrompt: string;
  quote: {
    text: string;
    author: string;
  };
}

export interface Subscriber {
  email: string;
  preferences: string[];
}
