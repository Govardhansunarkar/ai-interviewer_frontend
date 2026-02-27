export interface QuestionResult {
  question_number: number;
  question: string;
  category: string;
  answer: string | null;
  score: number;
  feedback: string;
  skipped: boolean;
}

export interface ReportData {
  session_id: string;
  total_questions: number;
  answered: number;
  skipped: number;
  average_score: number;
  best_answer: QuestionResult | null;
  worst_answer: QuestionResult | null;
  results: QuestionResult[];
  overall_feedback: string;
  duration_seconds: number;
}

export interface InterviewState {
  sessionId: string;
  resumeData: any;
  currentQuestion: string;
  questionNumber: number;
  totalQuestions: number;
  category: string;
  isFinished: boolean;
  answers: string[];
  report: ReportData | null;
}

const defaultState: InterviewState = {
  sessionId: "",
  resumeData: null,
  currentQuestion: "",
  questionNumber: 0,
  totalQuestions: 0,
  category: "",
  isFinished: false,
  answers: [],
  report: null,
};

let state = { ...defaultState };
let listeners: Array<() => void> = [];

export const interviewStore = {
  getState: () => state,

  setState(partial: Partial<InterviewState>) {
    state = { ...state, ...partial };
    listeners.forEach((fn) => fn());
  },

  subscribe(listener: () => void) {
    listeners.push(listener);
    return () => {
      listeners = listeners.filter((fn) => fn !== listener);
    };
  },

  reset() {
    state = { ...defaultState };
    listeners.forEach((fn) => fn());
  },

  addAnswer(answer: string) {
    state.answers = [...state.answers, answer];
    listeners.forEach((fn) => fn());
  },
};