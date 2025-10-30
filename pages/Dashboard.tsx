import React from 'react';
import { Page, PracticeSession } from '../types';
import { ArrowRight, BarChart2, TrendingUp } from 'lucide-react';
import { useLocalStorage } from '../hooks/useLocalStorage';

interface DashboardProps {
  navigate: (page: Page) => void;
}

const Chart: React.FC<{ title: string; children: React.ReactNode, icon: React.ReactNode }> = ({ title, children, icon }) => (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
        <div className="flex items-center gap-3 mb-4">
            <div className="bg-sky-100 dark:bg-sky-900/50 p-2 rounded-md">{icon}</div>
            <h3 className="text-xl font-bold text-gray-800 dark:text-white">{title}</h3>
        </div>
        {children}
    </div>
);

const CriterionBar: React.FC<{ label: string; score: number }> = ({ label, score }) => (
    <div className="flex items-center gap-3">
        <div className="w-40 text-sm text-gray-600 dark:text-gray-400">{label}</div>
        <div className="flex-1 bg-slate-200 dark:bg-gray-700 rounded-full h-6">
            <div
                className="bg-sky-500 h-6 rounded-full flex items-center justify-between px-2 text-white text-xs font-bold"
                style={{ width: `${(score / 9) * 100}%` }}
            >
               <span>{score.toFixed(1)}</span>
            </div>
        </div>
    </div>
);


const Dashboard: React.FC<DashboardProps> = ({ navigate }) => {
  const [practiceHistory] = useLocalStorage<PracticeSession[]>('ielts-practice-history', []);
  
  const averageScores = React.useMemo(() => {
    if (practiceHistory.length === 0) {
      return { tr: 0, cc: 0, lr: 0, gra: 0 };
    }
    const totals = practiceHistory.reduce((acc, session) => {
        acc.tr += session.feedback.taskResponse.score;
        acc.cc += session.feedback.coherenceAndCohesion.score;
        acc.lr += session.feedback.lexicalResource.score;
        acc.gra += session.feedback.grammaticalRangeAndAccuracy.score;
        return acc;
    }, { tr: 0, cc: 0, lr: 0, gra: 0 });

    return {
        tr: totals.tr / practiceHistory.length,
        cc: totals.cc / practiceHistory.length,
        lr: totals.lr / practiceHistory.length,
        gra: totals.gra / practiceHistory.length,
    };
  }, [practiceHistory]);

  return (
    <div className="space-y-8">
      <div className="bg-white dark:bg-gray-800 p-8 rounded-lg shadow-lg text-center">
        <h1 className="text-4xl sm:text-5xl font-bold text-gray-800 dark:text-white mb-3">
          Hikari <span className="text-sky-500 dark:text-sky-400">IELTS Coach</span>
        </h1>
        <p className="text-lg text-gray-600 dark:text-gray-300 mb-6 max-w-2xl mx-auto">
          Welcome back! Analyze your progress below or start a new session to sharpen your essay skills.
        </p>
        <button
          onClick={() => navigate('practice')}
          className="inline-flex items-center justify-center px-8 py-3 text-lg font-semibold text-white bg-sky-500 rounded-lg shadow-md hover:bg-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-400 focus:ring-opacity-75 transition-transform transform hover:scale-105"
        >
          Start New Practice Session
          <ArrowRight className="ml-2 h-6 w-6" />
        </button>
      </div>

      <h2 className="text-3xl font-bold">Your Progress Tracker</h2>

      {practiceHistory.length === 0 ? (
        <div className="bg-white dark:bg-gray-800 p-8 rounded-lg shadow-md text-center">
            <p className="text-gray-500 dark:text-gray-400">You haven't completed any practice sessions yet. Start a new session to see your progress here!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <Chart title="Overall Score Trend" icon={<TrendingUp className="text-sky-500 dark:text-sky-400" />}>
                <div className="flex items-end gap-2 h-48 p-4 border-l border-b dark:border-gray-600">
                    {practiceHistory.map(session => (
                        <div key={session.id} className="group relative flex-1 h-full flex items-end justify-center">
                           <div className="w-full bg-sky-500/50 hover:bg-sky-500 transition-colors rounded-t-md" style={{height: `${(session.feedback.overallScore / 9) * 100}%`}}></div>
                           <div className="absolute -bottom-10 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-900 text-white text-xs rounded py-1 px-2">
                             {session.feedback.overallScore.toFixed(1)}
                           </div>
                        </div>
                    ))}
                </div>
            </Chart>
            <Chart title="Average Score by Criterion" icon={<BarChart2 className="text-sky-500 dark:text-sky-400" />}>
                <div className="space-y-4">
                    <CriterionBar label="Task Response" score={averageScores.tr} />
                    <CriterionBar label="Coherence & Cohesion" score={averageScores.cc} />
                    <CriterionBar label="Lexical Resource" score={averageScores.lr} />
                    <CriterionBar label="Grammar" score={averageScores.gra} />
                </div>
            </Chart>
        </div>
      )}
    </div>
  );
};

export default Dashboard;