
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

export interface RobotConfig {
  chassisWidth: number;
  chassisLength: number;
  chassisHeight: number;
  wheelRadius: number;
  wheelWidth: number;
  mastHeight: number;
  mastWidth: number;
  lidarRotation: boolean;
  payloadModules: number;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
}
