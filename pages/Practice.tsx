import React, { useState, useCallback } from 'react';
import { QUESTION_TYPES, TOPICS } from '../constants';
import { QuestionType, PracticeState, PracticeSession } from '../types';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { geminiService } from '../services/geminiService';
import Spinner from '../components/Spinner';
import { Check, X, ArrowRight, Lightbulb, RefreshCw, FileText, Send, Edit } from 'lucide-react';
import TemplateModal from '../components/TemplateModal';

const initialPracticeState: PracticeState = {
  questionType: QuestionType.OPINION,
  topic: TOPICS[0],
  generatedQuestion: null,
  userKeywords: '',
  keywordsAreValid: false,
  keywordFeedback: null,
  essayPlan: '',
  userEssay: '',
  essayFeedback: null,
  currentStep: 'select_question',
};

const Practice: React.FC = () => {
    const [state, setState] = useLocalStorage<PracticeState>('ielts-practice-session', initialPracticeState);
    const [practiceHistory, setPracticeHistory] = useLocalStorage<PracticeSession[]>('ielts-practice-history', []);
    
    const [isLoading, setIsLoading] = useState(false);
    const [isTemplateLoading, setIsTemplateLoading] = useState(false);
    const [isTemplateModalOpen, setIsTemplateModalOpen] = useState(false);
    const [template, setTemplate] = useState<string | null>(null);
    const [rewriteInstruction, setRewriteInstruction] = useState('');

    const handleGenerateQuestion = useCallback(async (isChangeRequest: boolean = false) => {
        setIsLoading(true);
        const question = await geminiService.generateQuestion(state.questionType, state.topic, isChangeRequest ? state.generatedQuestion : null);
        setState(prev => ({ 
            ...initialPracticeState, // Reset everything for a new question
            questionType: prev.questionType,
            topic: prev.topic,
            generatedQuestion: question, 
            currentStep: 'enter_keywords' 
        }));
        setTemplate(null); // Clear old template
        setIsLoading(false);
    }, [state.questionType, state.topic, state.generatedQuestion, setState]);

    const handleCheckKeywords = useCallback(async () => {
        if (!state.generatedQuestion || !state.userKeywords) return;
        setIsLoading(true);
        const feedback = await geminiService.checkKeywords(state.generatedQuestion, state.userKeywords);
        if ('error' in feedback) {
            console.error(feedback.error);
            alert(`Error checking keywords: ${feedback.error}`);
        } else {
            const allCorrect = feedback.keywords.every(k => k.isCorrect) && feedback.keywords.length > 0;
            setState(prev => ({ 
                ...prev, 
                keywordFeedback: feedback,
                keywordsAreValid: allCorrect,
                currentStep: allCorrect ? 'write_essay' : 'enter_keywords'
            }));
        }
        setIsLoading(false);
    }, [state.generatedQuestion, state.userKeywords, setState]);

    const handleGetTemplate = useCallback(async (isChangeRequest: boolean = false) => {
        if (!state.generatedQuestion) return;
        setIsTemplateLoading(true);
        if (!isChangeRequest) setTemplate(null); // Clear previous before loading
        const newTemplate = await geminiService.generateTemplate(state.generatedQuestion, state.questionType, isChangeRequest ? template : null);
        setTemplate(newTemplate);
        setIsTemplateLoading(false);
    }, [state.generatedQuestion, state.questionType, template]);

    const handleGetFeedback = useCallback(async () => {
        if (!state.generatedQuestion || !state.userEssay) return;
        setIsLoading(true);
        const feedback = await geminiService.getEssayFeedback(state.generatedQuestion, state.userEssay);
        if ('error' in feedback) {
            console.error(feedback.error);
            alert(`Error getting feedback: ${feedback.error}`);
        } else {
            const newSession: PracticeSession = {
                id: new Date().toISOString(),
                date: new Date().toLocaleDateString(),
                question: state.generatedQuestion,
                feedback: feedback,
            };
            setPracticeHistory(prevHistory => [...prevHistory, newSession]);
            setState(prev => ({ ...prev, essayFeedback: feedback, currentStep: 'view_feedback' }));
        }
        setIsLoading(false);
    }, [state.generatedQuestion, state.userEssay, setState, setPracticeHistory]);
    
    const handleRewriteEssay = useCallback(async () => {
        if (!state.essayFeedback?.improvedEssay || !rewriteInstruction) return;
        setIsLoading(true);
        const rewrittenEssay = await geminiService.rewriteEssay(state.essayFeedback.improvedEssay, rewriteInstruction);
        setState(prev => ({
            ...prev,
            essayFeedback: prev.essayFeedback ? { ...prev.essayFeedback, improvedEssay: rewrittenEssay } : null
        }));
        setRewriteInstruction('');
        setIsLoading(false);
    }, [state.essayFeedback, rewriteInstruction, setState]);

    const renderStep = () => {
        switch (state.currentStep) {
            case 'select_question':
            case 'enter_keywords':
            case 'write_essay':
                return renderPracticeArea();
            case 'view_feedback':
                return renderFeedbackArea();
        }
    };
    
    const renderPracticeArea = () => (
        <>
            <TemplateModal 
                isOpen={isTemplateModalOpen}
                onClose={() => setIsTemplateModalOpen(false)}
                template={template}
                isLoading={isTemplateLoading}
                onShowAnother={() => handleGetTemplate(true)}
            />
            {/* Step 1: Select Question */}
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md mb-6">
                <h2 className="text-2xl font-bold mb-4 text-sky-600 dark:text-sky-400">1. Generate Your Question</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div>
                        <label htmlFor="topic" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Topic</label>
                        <select id="topic" value={state.topic} onChange={e => setState(p => ({...p, topic: e.target.value}))} className="w-full p-2 border rounded-md bg-slate-50 dark:bg-gray-700 dark:border-gray-600">
                            {TOPICS.map(t => <option key={t} value={t}>{t}</option>)}
                        </select>
                    </div>
                </div>
                <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Question Type</label>
                    <div className="flex flex-wrap gap-2">
                        {QUESTION_TYPES.map(type => (
                            <button key={type} onClick={() => setState(p => ({...p, questionType: type}))} className={`px-3 py-2 text-sm rounded-full ${state.questionType === type ? 'bg-sky-500 text-white' : 'bg-slate-200 dark:bg-gray-700 hover:bg-sky-100 dark:hover:bg-gray-600'}`}>
                                {type}
                            </button>
                        ))}
                    </div>
                </div>
                <div className="flex items-center gap-4">
                    <button onClick={() => handleGenerateQuestion(false)} disabled={isLoading} className="bg-sky-500 text-white px-4 py-2 rounded-md hover:bg-sky-600 disabled:bg-slate-400 flex items-center gap-2">
                        {isLoading && !state.generatedQuestion ? <Spinner size="5" /> : <Lightbulb size={18} />} Generate Question
                    </button>
                    {state.generatedQuestion && (
                        <button onClick={() => handleGenerateQuestion(true)} disabled={isLoading} className="bg-slate-500 text-white px-4 py-2 rounded-md hover:bg-slate-600 disabled:bg-slate-400 flex items-center gap-2">
                           {isLoading && state.generatedQuestion ? <Spinner size="5"/> : <RefreshCw size={18} />} Change Question
                        </button>
                    )}
                </div>
                {state.generatedQuestion && (
                    <div className="mt-4 p-4 bg-slate-100 dark:bg-gray-700 rounded-md">
                        <p className="font-semibold text-lg">{state.generatedQuestion}</p>
                    </div>
                )}
            </div>

            {/* Step 2: Keywords */}
            {state.generatedQuestion && (
                <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md mb-6">
                    <h2 className="text-2xl font-bold mb-4 text-sky-600 dark:text-sky-400">2. Identify Keywords</h2>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Enter the essential keywords from the question that must be addressed in your essay. Separate them with commas.</p>
                    <div className="flex gap-4">
                        <input type="text" value={state.userKeywords} onChange={e => setState(p => ({...p, userKeywords: e.target.value}))} placeholder="e.g., technology, education, future" className="flex-grow p-2 border rounded-md bg-slate-50 dark:bg-gray-700 dark:border-gray-600"/>
                        <button onClick={handleCheckKeywords} disabled={isLoading || !state.userKeywords} className="bg-sky-500 text-white px-4 py-2 rounded-md hover:bg-sky-600 disabled:bg-slate-400 flex items-center gap-2">
                            {isLoading ? <Spinner size="5" /> : <Check size={18}/>} Check Keywords
                        </button>
                    </div>
                     {state.keywordFeedback && (
                        <div className="mt-4 space-y-3">
                            {state.keywordFeedback.keywords.map((kw, i) => (
                                <div key={i} className={`p-3 rounded-md flex items-start gap-3 ${kw.isCorrect ? 'bg-green-100 dark:bg-green-900/50' : 'bg-red-100 dark:bg-red-900/50'}`}>
                                    {kw.isCorrect ? <Check className="text-green-600 dark:text-green-400 mt-1 flex-shrink-0" /> : <X className="text-red-600 dark:text-red-400 mt-1 flex-shrink-0"/>}
                                    <div>
                                        <span className="font-bold">{kw.keyword}</span>: <span className="text-sm">{kw.explanation}</span>
                                    </div>
                                </div>
                            ))}
                             <div className="p-3 bg-blue-100 dark:bg-blue-900/50 rounded-md">
                                <p><span className="font-bold">Summary:</span> {state.keywordFeedback.summary}</p>
                                <p className="mt-1"><span className="font-bold">Correct Keywords:</span> {state.keywordFeedback.correctKeywords.join(', ')}</p>
                            </div>
                            {state.keywordsAreValid && (
                                <div className="mt-4 p-4 bg-green-100 dark:bg-green-800/50 text-green-800 dark:text-green-200 rounded-lg flex items-center gap-3">
                                    <Check />
                                    <p className="font-semibold">Great! You've identified the key areas. You can now proceed to planning and writing your essay.</p>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            )}

            {/* Step 3: Write Essay */}
            {state.keywordsAreValid && (
                <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
                     <div className="flex justify-between items-center mb-4">
                        <h2 className="text-2xl font-bold text-sky-600 dark:text-sky-400">3. Plan & Write Your Essay</h2>
                        <button onClick={() => { setIsTemplateModalOpen(true); if (!template) { handleGetTemplate(false); }}} disabled={isTemplateLoading} className="bg-teal-500 text-white px-4 py-2 text-sm rounded-md hover:bg-teal-600 flex items-center gap-2">
                            <FileText size={16}/> Show Template
                        </button>
                    </div>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <div>
                            <label className="font-bold text-lg">Planning / Outline</label>
                            <textarea value={state.essayPlan} onChange={e => setState(p => ({...p, essayPlan: e.target.value}))} className="w-full h-96 mt-2 p-3 border rounded-md bg-slate-50 dark:bg-gray-700 dark:border-gray-600 resize-none" placeholder="Jot down your main ideas, arguments, and examples here..."></textarea>
                        </div>
                        <div>
                            <label className="font-bold text-lg">Your Essay</label>
                            <textarea value={state.userEssay} onChange={e => setState(p => ({...p, userEssay: e.target.value}))} className="w-full h-96 mt-2 p-3 border rounded-md bg-slate-50 dark:bg-gray-700 dark:border-gray-600 resize-none" placeholder="Write your full essay here..."></textarea>
                            <div className="text-right mt-1 text-sm text-gray-500">{state.userEssay.split(/\s+/).filter(Boolean).length} words</div>
                        </div>
                    </div>
                    <div className="mt-6 text-center">
                         <button onClick={handleGetFeedback} disabled={isLoading || state.userEssay.length < 50} className="bg-green-500 text-white px-6 py-3 rounded-lg hover:bg-green-600 disabled:bg-slate-400 font-bold flex items-center gap-2 mx-auto">
                            {isLoading ? <Spinner size="5" /> : <Send size={18}/>} Get Feedback
                        </button>
                    </div>
                </div>
            )}
        </>
    );

    const renderFeedbackArea = () => {
        if (!state.essayFeedback) return <p>No feedback available.</p>;

        const renderScorePill = (label: string, score: number) => (
            <div className="flex flex-col items-center p-4 bg-slate-100 dark:bg-gray-700 rounded-lg">
                <span className="text-sm font-medium text-gray-500 dark:text-gray-400">{label}</span>
                <span className="text-2xl font-bold text-sky-600 dark:text-sky-400">{score.toFixed(1)}</span>
            </div>
        );

        return (
            <div className="space-y-6">
                <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
                     <h2 className="text-3xl font-bold mb-4 text-center">Your Feedback Report</h2>
                     <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
                        {renderScorePill("Task Response", state.essayFeedback.taskResponse?.score ?? 0)}
                        {renderScorePill("Cohesion", state.essayFeedback.coherenceAndCohesion?.score ?? 0)}
                        {renderScorePill("Lexical Resource", state.essayFeedback.lexicalResource?.score ?? 0)}
                        {renderScorePill("Grammar", state.essayFeedback.grammaticalRangeAndAccuracy?.score ?? 0)}
                        <div className="col-span-2 md:col-span-1 flex flex-col items-center justify-center p-4 bg-sky-500 text-white rounded-lg">
                            <span className="text-sm font-medium uppercase tracking-wider">Overall</span>
                            <span className="text-4xl font-extrabold">{(state.essayFeedback.overallScore ?? 0).toFixed(1)}</span>
                        </div>
                     </div>
                     <div className="space-y-4">
                        <div><h3 className="font-bold text-lg">Task Response:</h3><p className="text-base leading-relaxed">{state.essayFeedback.taskResponse?.feedback ?? "Feedback not available."}</p></div>
                        <div><h3 className="font-bold text-lg">Coherence & Cohesion:</h3><p className="text-base leading-relaxed">{state.essayFeedback.coherenceAndCohesion?.feedback ?? "Feedback not available."}</p></div>
                        <div><h3 className="font-bold text-lg">Lexical Resource:</h3><p className="text-base leading-relaxed">{state.essayFeedback.lexicalResource?.feedback ?? "Feedback not available."}</p></div>
                        <div><h3 className="font-bold text-lg">Grammatical Range & Accuracy:</h3><p className="text-base leading-relaxed">{state.essayFeedback.grammaticalRangeAndAccuracy?.feedback ?? "Feedback not available."}</p></div>
                     </div>
                </div>
                 <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
                    <h3 className="text-2xl font-bold mb-3 text-green-600 dark:text-green-400">Improved Essay Version (Band {'>'}= 8.0)</h3>
                    <div className="p-4 bg-slate-100 dark:bg-gray-700 rounded-md whitespace-pre-wrap font-serif">{state.essayFeedback.improvedEssay ?? "Improved essay not available."}</div>

                    <h4 className="text-xl font-bold mt-6 mb-2">What was changed:</h4>
                    <ul className="list-disc list-inside space-y-1 text-sm">
                        {(state.essayFeedback.whatWasChanged ?? []).map((change, i) => <li key={i}>{change}</li>)}
                    </ul>

                     <div className="mt-6 border-t pt-4 dark:border-gray-700">
                        <h4 className="text-lg font-semibold mb-2">Rewrite Improved Version</h4>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">Give instructions to modify the improved essay (e.g., 'simplify the vocabulary', 'use shorter sentences').</p>
                        <div className="flex gap-2">
                             <input type="text" value={rewriteInstruction} onChange={e => setRewriteInstruction(e.target.value)} placeholder="Enter rewrite instructions..." className="flex-grow p-2 border rounded-md bg-slate-50 dark:bg-gray-700 dark:border-gray-600"/>
                             <button onClick={handleRewriteEssay} disabled={isLoading || !rewriteInstruction} className="bg-indigo-500 text-white px-4 py-2 rounded-md hover:bg-indigo-600 disabled:bg-slate-400 flex items-center gap-2">
                                {isLoading ? <Spinner size="5"/> : <Edit size={16}/>} Rewrite
                            </button>
                        </div>
                    </div>

                </div>
                <button onClick={() => setState(initialPracticeState)} className="w-full bg-slate-600 text-white p-3 rounded-md hover:bg-slate-700">Start New Session</button>
            </div>
        )
    };

    return (
        <div className="max-w-7xl mx-auto pb-12">
           {renderStep()}
        </div>
    );
};

export default Practice;