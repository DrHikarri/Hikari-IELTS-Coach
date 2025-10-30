import { GoogleGenAI, Type } from "@google/genai";
import { EssayFeedback, KeywordFeedback, QuestionType } from "../types";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  // This is a fallback for development; in production, the key should be set.
  console.warn("API_KEY is not set. Using a placeholder. App will not function correctly without a valid API key.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const model = 'gemini-2.5-flash';

export const geminiService = {
  async generateQuestion(type: QuestionType, topic: string, previousQuestion: string | null): Promise<string> {
    const previousQuestionPrompt = previousQuestion ? `It must be different from this question: "${previousQuestion}"` : "";
    const prompt = `Generate an authentic IELTS Writing Task 2 question.
      The question type must be: "${type}".
      The topic must be about: "${topic}".
      ${previousQuestionPrompt}
      Provide only the question text, without any labels or extra formatting.`;

    try {
      const response = await ai.models.generateContent({
        model,
        contents: prompt,
      });
      return response.text;
    } catch (error) {
      console.error("Error generating question:", error);
      return "Error: Could not generate a question. Please check your API key and try again.";
    }
  },

  async checkKeywords(question: string, keywords: string): Promise<KeywordFeedback | { error: string }> {
    const prompt = `
    You are an expert IELTS examiner. Analyze the user's keywords for the given IELTS Writing Task 2 question.
    
    Question: "${question}"
    User's Keywords: "${keywords}"

    Your task is to:
    1. Identify the truly essential keywords in the question that must be addressed.
    2. Evaluate each of the user's provided keywords. For each keyword, determine if it is correct and provide a brief, precise explanation.
    3. Provide a summary of the user's keyword selection, and a list of the correct keywords.
    `;

    try {
        const response = await ai.models.generateContent({
            model,
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        keywords: {
                            type: Type.ARRAY,
                            items: {
                                type: Type.OBJECT,
                                properties: {
                                    keyword: { type: Type.STRING },
                                    isCorrect: { type: Type.BOOLEAN },
                                    explanation: { type: Type.STRING },
                                },
                                required: ['keyword', 'isCorrect', 'explanation']
                            }
                        },
                        summary: { type: Type.STRING },
                        correctKeywords: {
                            type: Type.ARRAY,
                            items: { type: Type.STRING }
                        }
                    },
                    required: ['keywords', 'summary', 'correctKeywords']
                }
            }
        });
        return JSON.parse(response.text);
    } catch (error) {
        console.error("Error checking keywords:", error);
        return { error: "Failed to check keywords." };
    }
  },

  async generateTemplate(question: string, type: QuestionType, previousTemplate: string | null): Promise<string> {
    const previousTemplatePrompt = previousTemplate ? `It must be a different variation from this template: "${previousTemplate}"` : "";
    const prompt = `
    Create a brief and simple IELTS Writing Task 2 essay template for the following question.
    
    Question: "${question}"
    Question Type: "${type}"

    The template must provide a clear structure (Introduction, Body Paragraph 1, Body Paragraph 2, Conclusion) using incomplete sentences and direct sentence starters that the user can complete.
    For example: "A prevalent view is that __________, while others argue __________. This essay will explore both perspectives."
    The template must be directly tailored to the provided question and topic. Avoid long explanatory paragraphs. 
    Use markdown double asterisks for bolding key structural elements like **Introduction:**.
    
    ${previousTemplatePrompt}
    `;
    try {
      const response = await ai.models.generateContent({ model, contents: prompt });
      return response.text;
    } catch (error) {
        console.error("Error generating template:", error);
        return "Error: Could not generate a template.";
    }
  },

  async getEssayFeedback(question: string, essay: string): Promise<EssayFeedback | { error: string }> {
    const prompt = `
      You are an expert IELTS examiner providing feedback on an IELTS Writing Task 2 essay.
      
      Question: "${question}"
      Essay Submitted by User: "${essay}"
      
      Your task is to provide a detailed feedback report in JSON format.
      Even if the essay is very short, incomplete, or off-topic, you MUST provide your best-effort band score estimate for each criterion and a full feedback structure. Do not refuse to provide a score or the improved essay.
      
      The report must include:
      1.  **Scores and Feedback**: For each of the four IELTS criteria (Task Response, Coherence and Cohesion, Lexical Resource, Grammatical Range and Accuracy), provide a band score (on the 9-band scale in 0.5 increments) and brief, constructive feedback that directly references parts of the user's essay.
      2.  **Overall Score**: An overall band score, which is the average of the four criteria scores.
      3.  **Improved Essay**: A rewritten, high-band (Band 8.0+) version of the essay that directly addresses the question.
      4.  **What Was Changed**: A bulleted list of the most important improvements made in the rewritten version, explaining *why* they improve the essay's quality and band score.
    `;
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-pro', // Using a more powerful model for detailed analysis
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        taskResponse: {
                            type: Type.OBJECT,
                            properties: {
                                score: { type: Type.NUMBER },
                                feedback: { type: Type.STRING },
                            },
                            required: ['score', 'feedback'],
                        },
                        coherenceAndCohesion: {
                            type: Type.OBJECT,
                            properties: {
                                score: { type: Type.NUMBER },
                                feedback: { type: Type.STRING },
                            },
                            required: ['score', 'feedback'],
                        },
                        lexicalResource: {
                            type: Type.OBJECT,
                            properties: {
                                score: { type: Type.NUMBER },
                                feedback: { type: Type.STRING },
                            },
                             required: ['score', 'feedback'],
                        },
                        grammaticalRangeAndAccuracy: {
                            type: Type.OBJECT,
                            properties: {
                                score: { type: Type.NUMBER },
                                feedback: { type: Type.STRING },
                            },
                             required: ['score', 'feedback'],
                        },
                        overallScore: { type: Type.NUMBER },
                        improvedEssay: { type: Type.STRING },
                        whatWasChanged: {
                            type: Type.ARRAY,
                            items: {
                                type: Type.STRING
                            }
                        }
                    },
                    required: [
                        'taskResponse', 
                        'coherenceAndCohesion', 
                        'lexicalResource', 
                        'grammaticalRangeAndAccuracy', 
                        'overallScore', 
                        'improvedEssay', 
                        'whatWasChanged'
                    ],
                }
            }
        });
        return JSON.parse(response.text);
    } catch (error) {
        console.error("Error getting essay feedback:", error);
        return { error: "Failed to get essay feedback." };
    }
  },

  async rewriteEssay(essayToRewrite: string, instructions: string): Promise<string> {
    const prompt = `
    Rewrite the following essay based *only* on these instructions: "${instructions}".
    Do not add any other commentary, preamble, or explanation. Just provide the rewritten essay text.

    Essay to rewrite:
    ---
    ${essayToRewrite}
    ---
    `;
    try {
      const response = await ai.models.generateContent({ model, contents: prompt });
      return response.text;
    } catch (error) {
        console.error("Error rewriting essay:", error);
        return "Error: Could not rewrite the essay.";
    }
  }
};