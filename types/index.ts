// Interview Mode Types
export type InterviewMode = 'text' | 'voice';

// Job Role Types
export const JOB_ROLES = [
  'Software Engineer (Frontend)',
  'Software Engineer (Backend)',
  'Software Engineer (Full-Stack)',
  'Product Manager',
  'Data Analyst',
  'Data Scientist',
  'UX/UI Designer',
  'Marketing Manager',
  'Sales Representative',
  'Customer Success Manager',
] as const;

export type JobRole = typeof JOB_ROLES[number];

// Interview Status
export type InterviewStatus = 'in_progress' | 'completed';

// Interview Session
export interface InterviewSession {
  id: string;
  jobRole: JobRole;
  mode: InterviewMode;
  status: InterviewStatus;
  overallScore?: number;
  createdAt: Date;
  updatedAt: Date;
  questions: QuestionData[];
}

// Question Data
export interface QuestionData {
  id: string;
  interviewId: string;
  questionText: string;
  answerText?: string;
  answerAudioUrl?: string;
  structureScore?: number;
  relevanceScore?: number;
  toneScore?: number;
  overallScore?: number;
  feedback?: string;
  order: number;
  createdAt: Date;
  updatedAt: Date;
}

// Evaluation Response
export interface EvaluationResponse {
  structureScore: number;
  relevanceScore: number;
  toneScore: number;
  overallScore: number;
  suggestions: string[];
}

// API Response Types
export interface StartInterviewResponse {
  interviewId: string;
  firstQuestion: QuestionData;
}

export interface SubmitAnswerResponse {
  evaluation: EvaluationResponse;
  nextQuestion?: QuestionData;
  completed: boolean;
}

export interface TranscribeResponse {
  transcript: string;
}

export interface TTSResponse {
  audioUrl: string;
}

// Interview Phase
export type InterviewPhase = 'question' | 'answering' | 'feedback';
