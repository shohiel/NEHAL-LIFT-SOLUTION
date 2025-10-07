import React, { useState } from 'react';
import GeminiDiagnoser from './GeminiDiagnoser';
import ErrorCodeAnalyzer from './ErrorCodeAnalyzer';
import VisualDiagnoser from './VisualDiagnoser';
import SparklesIcon from './icons/SparklesIcon';
import CodeIcon from './icons/CodeIcon';
import VideoIcon from './icons/VideoIcon';
import WrenchIcon from './icons/WrenchIcon';

type Tool = 'none' | 'text' | 'code' | 'visual';

const ToolCard: React.FC<{
    icon: React.ReactNode;
    title: string;
    description: string;
    onClick: () => void;
}> = ({ icon, title, description, onClick }) => (
    <div 
        onClick={onClick}
        className="bg-white p-6 rounded-lg shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 cursor-pointer flex flex-col items-start"
    >
        <div className="bg-primary text-white rounded-lg p-3 mb-4 inline-block">
            {icon}
        </div>
        <h3 className="text-xl font-bold text-secondary mb-2">{title}</h3>
        <p className="text-gray-600 flex-grow text-sm">{description}</p>
        <span className="mt-4 text-primary font-semibold hover:underline">Start Now &rarr;</span>
    </div>
);

const AiDiagnosticsHub: React.FC = () => {
    const [activeTool, setActiveTool] = useState<Tool>('none');

    const renderTool = () => {
        switch (activeTool) {
            case 'text':
                return <GeminiDiagnoser />;
            case 'code':
                return <ErrorCodeAnalyzer />;
            case 'visual':
                return <VisualDiagnoser />;
            default:
                return null;
        }
    };

    if (activeTool !== 'none') {
        return (
            <div className="py-16 px-4 md:px-8 bg-light">
                <button
                    onClick={() => setActiveTool('none')}
                    className="mb-8 flex items-center text-primary font-semibold hover:underline"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                    Back to All Tools
                </button>
                {renderTool()}
            </div>
        );
    }

    return (
        <div className="py-16 px-4 md:px-8 bg-light">
            <div className="max-w-4xl mx-auto text-center">
                <div className="inline-flex text-primary">
                  <SparklesIcon />
                </div>
                <h2 className="text-4xl font-bold text-secondary mt-2">AI Diagnostic Tools</h2>
                <p className="mt-4 text-lg text-gray-600">
                    Got a problem with your lift? Choose one of our AI-powered tools below to get a fast, preliminary diagnosis and expert recommendations.
                </p>
            </div>
            <div className="max-w-5xl mx-auto mt-12 grid grid-cols-1 md:grid-cols-3 gap-8">
                <ToolCard
                    icon={<WrenchIcon />}
                    title="Describe the Problem"
                    description="Write a description of the issue you're facing. Our AI will analyze it and suggest potential causes."
                    onClick={() => setActiveTool('text')}
                />
                <ToolCard
                    icon={<CodeIcon />}
                    title="Analyze an Error Code"
                    description="Enter an error code from your lift's display panel to understand what it means and what to do next."
                    onClick={() => setActiveTool('code')}
                />
                <ToolCard
                    icon={<VideoIcon />}
                    title="Live Visual & Audio Diagnosis"
                    description="Start a live video call with our AI assistant. Show the problem and talk through it for real-time analysis."
                    onClick={() => setActiveTool('visual')}
                />
            </div>
        </div>
    );
};

export default AiDiagnosticsHub;