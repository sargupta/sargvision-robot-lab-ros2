
export interface Step {
  id: string;
  title: string;
  description: string;
  command?: string;
  code?: string;
  fileName?: string;
  language: 'bash' | 'xml' | 'python';
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

// Legacy type for backwards compatibility - will be phased out
export type RobotMood = 'happy' | 'neutral' | 'focused' | 'alert' | 'processing';

// Re-export modern emotion system types
export type { RobotMood as ModernRobotMood, FaceParams, PersonalityProfile, EmotionTrigger } from './types/emotion';

export interface ServiceTask {
  id: string;
  label: string;
  status: 'pending' | 'active' | 'completed';
}

export interface VirtualFile {
  name: string;
  content: string;
  language: 'xml' | 'python' | 'bash';
}

export type VoiceState = 'idle' | 'listening' | 'speaking' | 'thinking';

export interface RobotConfig {
  baseWidth: number;
  baseLength: number;
  baseHeight: number;
  torsoHeight: number;
  trayCount: number;
  trayRadius: number;
  headRotation: boolean;
  musicPlaying: boolean;
  autoNavigate: boolean;
  primaryColor: string;
  accentColor: string;
  wheelRadius: number;
  tasks: ServiceTask[];
  activeTaskId: string | null;
  voiceState?: VoiceState;
  mood?: RobotMood;
}
