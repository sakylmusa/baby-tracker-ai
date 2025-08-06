
import React, { useState, useCallback } from 'react';
import { Activity } from '../types';
import { getAIsummary } from '../services/geminiService';
import { ICONS } from '../constants';

interface SummaryProps {
  activities: Activity[];
}

export const Summary: React.FC<SummaryProps> = ({ activities }) => {
  const [summary, setSummary] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGenerateSummary = useCallback(async () => {
    setIsLoading(true);
    setError('');
    setSummary('');

    // Get activities from the last 24 hours
    const twentyFourHoursAgo = new Date().getTime() - 24 * 60 * 60 * 1000;
    const recentActivities = activities.filter(a => new Date(a.type === 'SLEEP' ? a.startTime : a.timestamp).getTime() > twentyFourHoursAgo);

    if (recentActivities.length < 2) {
        setError("Not enough activity in the last 24 hours to generate a summary.");
        setIsLoading(false);
        return;
    }

    try {
      const result = await getAIsummary(recentActivities);
      setSummary(result);
    } catch (e: any) {
      setError(e.message || "An unknown error occurred.");
    } finally {
      setIsLoading(false);
    }
  }, [activities]);

  return (
    <div className="p-4 space-y-4">
      <div className="text-center bg-indigo-100 p-6 rounded-xl">
        <div className="flex justify-center mb-4">
            <div className="w-16 h-16 rounded-full bg-brand-primary text-white flex items-center justify-center">
             {ICONS.SUMMARY}
            </div>
        </div>
        <h2 className="text-xl font-bold text-brand-primary">AI Daily Summary</h2>
        <p className="text-brand-subtle mt-2">Get a helpful summary of your baby's last 24 hours.</p>
        <button
          onClick={handleGenerateSummary}
          disabled={isLoading}
          className="mt-4 bg-brand-primary text-white font-bold py-3 px-6 rounded-full transition-all disabled:bg-gray-400 hover:bg-indigo-700 w-full max-w-xs mx-auto"
        >
          {isLoading ? 'Generating...' : 'Generate Summary'}
        </button>
      </div>

      {isLoading && (
        <div className="text-center p-4">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-primary mx-auto"></div>
          <p className="mt-2 text-brand-subtle">The AI is thinking...</p>
        </div>
      )}

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-xl" role="alert">
          <strong className="font-bold">Oops! </strong>
          <span className="block sm:inline">{error}</span>
        </div>
      )}
      
      {summary && (
        <div className="bg-white p-5 rounded-xl shadow-sm">
          <h3 className="font-bold text-brand-text mb-2">Your Daily Briefing</h3>
          <p className="text-brand-text whitespace-pre-wrap leading-relaxed">{summary}</p>
        </div>
      )}
    </div>
  );
};
