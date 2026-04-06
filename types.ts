
export type AppMode = 'rti' | 'global' | 'declassified';

export interface GroundingSource {
  title: string;
  uri: string;
}

export interface TimelineEvent {
  date: string;
  description: string;
}

export interface Alert {
  id: string;
  keyword: string;
  agency?: string;
  timestamp: Date;
  active: boolean;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  sources?: GroundingSource[];
  isSearching?: boolean;
  isDraft?: boolean;
  isPublicRecord?: boolean;
  timeline?: TimelineEvent[];
  mode?: AppMode;
}

export interface RTIDraftDetails {
  authority: string;
  subject: string;
  specificDetails: string;
  period: string;
}
