
export type AppView =
  | 'welcome'
  | 'login'
  | 'register'
  | 'dashboard'
  | 'diagnosis'
  | 'assistant'
  | 'data'
  | 'profile'
  | 'history';

export type CropType = '苹果' | '番茄' | '玉米' | '小麦';

export interface DiagnosisResult {
  diseaseName: string;
  confidence: number;
  symptoms: string[];
  recommendations: string[];
  prevention: string[];
  contagionLevel?: '极高' | '高' | '中' | '低';
  urgency?: '即刻处理' | '紧急' | '常规' | '观察';
}

export interface User {
  email: string;
  name: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export interface ChatSession {
  id: string;
  title: string;
  messages: ChatMessage[];
  timestamp: number;
}
