import React, { useState, useCallback } from 'react';
import { analyzeErrorCode } from '../services/geminiService';
import CodeIcon from './icons/CodeIcon';

const ErrorCodeAnalyzer: React.FC = () => {
  const [errorCode, setErrorCode] = useState('');
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = useCallback(async () => {
    if (!errorCode.trim()) {
      setError('Please enter an error code to analyze.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setAnalysis(null);
    try {
      const result = await analyzeErrorCode(errorCode);
      setAnalysis(result);
    } catch (err) {
      setError('Sorry, we encountered an error trying to analyze this code. Please check the code and try again.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [errorCode]);

  const renderAnalysis = (text: string) => {
    return text.split('\n').map((line, index) => {
        if (line.startsWith('### ')) {
            return <h3 key={index} className="text-xl font-semibold mt-4 mb-2 text-primary">{line.substring(4)}</h3>;
        }
        if (line.startsWith('* ')) {
            return <li key={index} className="ml-5 list-disc">{line.substring(2)}</li>;
        }
        return <p key={index} className="my-1">{line}</p>;
    });
  };

  return (
    <div className="max-w-4xl mx-auto p-8 rounded-lg shadow-2xl bg-gradient-to-br from-gray-700 via-gray-900 to-black text-white">
      <div className="flex items-center mb-6">
        <CodeIcon />
        <h2 className="text-3xl font-bold ml-3">AI Error Code Analyzer</h2>
      </div>
      <p className="mb-6 text-gray-300">
        Enter the error code shown on your lift's display. Our AI will provide information about the potential issue and the recommended course of action.
      </p>
      
      <div className="bg-white/10 p-4 rounded-lg">
        <label htmlFor="error-code" className="block text-sm font-medium text-gray-200 mb-2">
          Enter Error Code (e.g., "E-05", "F21")
        </label>
        <input
          id="error-code"
          type="text"
          className="w-full p-3 rounded-md bg-white/20 placeholder-gray-400 focus:ring-2 focus:ring-accent focus:outline-none transition"
          placeholder="Type code here..."
          value={errorCode}
          onChange={(e) => setErrorCode(e.target.value)}
          disabled={isLoading}
        />
      </div>

      <div className="mt-6">
        <button
          onClick={handleAnalyze}
          disabled={isLoading}
          className="w-full flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-secondary bg-accent hover:bg-amber-400 disabled:bg-gray-400 disabled:cursor-not-allowed transition-all transform hover:scale-105"
        >
          {isLoading ? (
            <>
              <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Analyzing...
            </>
          ) : 'Analyze Code'}
        </button>
      </div>
      
      {error && <div className="mt-6 p-4 bg-red-500/50 border border-red-400 text-white rounded-md">{error}</div>}

      {analysis && (
        <div className="mt-8 p-6 bg-white/10 rounded-lg animate-fade-in">
          <h3 className="text-2xl font-bold mb-4 text-accent">Analysis Result</h3>
          <div className="prose prose-invert text-gray-200">{renderAnalysis(analysis)}</div>
        </div>
      )}
    </div>
  );
};

export default ErrorCodeAnalyzer;