
import React, { useState, useCallback } from 'react';
import { diagnoseLiftProblem } from '../services/geminiService';
import SparklesIcon from './icons/SparklesIcon';

const GeminiDiagnoser: React.FC = () => {
  const [problemDescription, setProblemDescription] = useState('');
  const [diagnosis, setDiagnosis] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDiagnose = useCallback(async () => {
    if (!problemDescription.trim()) {
      setError('Please describe the problem before diagnosing.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setDiagnosis(null);
    try {
      const result = await diagnoseLiftProblem(problemDescription);
      setDiagnosis(result);
    } catch (err) {
      setError('Sorry, we encountered an error trying to diagnose the problem. Please try again later.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [problemDescription]);
  
  const renderDiagnosis = (text: string) => {
    return text.split('\n').map((line, index) => {
        if (line.startsWith('### ')) {
            return <h3 key={index} className="text-xl font-semibold mt-4 mb-2 text-primary">{line.substring(4)}</h3>;
        }
        if (line.startsWith('**') && line.endsWith('**')) {
            return <p key={index} className="font-bold my-1">{line.substring(2, line.length - 2)}</p>;
        }
        if (line.startsWith('* ')) {
            return <li key={index} className="ml-5 list-disc">{line.substring(2)}</li>;
        }
        return <p key={index} className="my-1">{line}</p>;
    });
  };

  return (
    <div className="max-w-4xl mx-auto p-8 rounded-lg shadow-2xl bg-gradient-to-br from-primary to-blue-900 text-white">
      <div className="flex items-center mb-6">
        <SparklesIcon />
        <h2 className="text-3xl font-bold ml-3">AI-Powered Lift Problem Diagnoser</h2>
      </div>
      <p className="mb-6 text-blue-200">
        Experiencing an issue with your lift? Describe the problem below, and our AI assistant will provide a preliminary diagnosis and recommend next steps.
      </p>
      
      <div className="bg-white/10 p-4 rounded-lg">
        <label htmlFor="problem-description" className="block text-sm font-medium text-blue-100 mb-2">
          Describe the problem (e.g., "The doors won't close," "It's making a loud grinding noise.")
        </label>
        <textarea
          id="problem-description"
          rows={4}
          className="w-full p-3 rounded-md bg-white/20 placeholder-blue-300 focus:ring-2 focus:ring-accent focus:outline-none transition"
          placeholder="Type here..."
          value={problemDescription}
          onChange={(e) => setProblemDescription(e.target.value)}
          disabled={isLoading}
        />
      </div>

      <div className="mt-6">
        <button
          onClick={handleDiagnose}
          disabled={isLoading}
          className="w-full flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-secondary bg-accent hover:bg-amber-400 disabled:bg-gray-400 disabled:cursor-not-allowed transition-all transform hover:scale-105"
        >
          {isLoading ? (
            <>
              <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Diagnosing...
            </>
          ) : 'Diagnose Problem'}
        </button>
      </div>
      
      {error && <div className="mt-6 p-4 bg-red-500/50 border border-red-400 text-white rounded-md">{error}</div>}

      {diagnosis && (
        <div className="mt-8 p-6 bg-white/10 rounded-lg animate-fade-in">
          <h3 className="text-2xl font-bold mb-4 text-accent">Diagnosis Result</h3>
          <div className="prose prose-invert text-blue-100">{renderDiagnosis(diagnosis)}</div>
        </div>
      )}
    </div>
  );
};

export default GeminiDiagnoser;
