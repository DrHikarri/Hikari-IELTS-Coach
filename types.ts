export type Page = 'dashboard' | 'practice';

export enum QuestionType {
    OPINION = "Opinion (Agree or Disagree)",
    DISCUSSION = "Discussion (Discuss both views)",
    OPINION_DISCUSSION = "Opinion/Discussion (Discuss both views and give your opinion)",
    SITUATION = "Problem & Solution",
    TWO_PART = "Two-part Question",
}

export interface KeywordFeedback {
    keywords: { keyword: string; isCorrect: boolean; explanation: string }[];
    summary: string;
    correctKeywords: string[];
}

export interface EssayFeedback {
    taskResponse: {
        score: number;
        feedback: string;
    };
    coherenceAndCohesion: {
        score: number;
        feedback: string;
    };
    lexicalResource: {
        score: number;
        feedback: string;
    };
    grammaticalRangeAndAccuracy: {
        score: number;
        feedback: string;
    };
    overallScore: number;
    improvedEssay: string;
    whatWasChanged: string[];
}

export interface PracticeState {
    questionType: QuestionType;
    topic: string;
    generatedQuestion: string | null;
    userKeywords: string;
    keywordsAreValid: boolean;
    keywordFeedback: KeywordFeedback | null;
    essayPlan: string;
    userEssay: string;
    essayFeedback: EssayFeedback | null;
    currentStep: 'select_question' | 'enter_keywords' | 'write_essay' | 'view_feedback';
}

export interface PracticeSession {
    id: string;
    date: string;
    question: string;
    feedback: EssayFeedback;
}
