import React from 'react';
import SparklesIcon from './icons/SparklesIcon';

interface HeroProps {
    onDiagnoseClick: () => void;
}

const Hero: React.FC<HeroProps> = ({ onDiagnoseClick }) => {
  return (
    <div className="relative bg-secondary text-white overflow-hidden">
        <div 
            className="absolute inset-0 bg-cover bg-center opacity-20" 
            style={{ backgroundImage: "url('https://picsum.photos/1920/1080?grayscale&blur=2')" }}>
        </div>
      <div className="relative max-w-7xl mx-auto py-24 px-4 sm:py-32 sm:px-6 lg:px-8 text-center">
        <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
          Elevating Your World
        </h1>
        <p className="mt-6 max-w-2xl mx-auto text-xl text-gray-300">
          Providing safe, reliable, and innovative lift solutions for installation, maintenance, and repair.
        </p>
        <div className="mt-10 max-w-sm mx-auto sm:max-w-none sm:flex sm:justify-center">
          <button
            onClick={onDiagnoseClick}
            className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-4 border border-transparent text-base font-medium rounded-md shadow-sm text-secondary bg-accent hover:bg-amber-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-secondary focus:ring-accent transition-transform transform hover:scale-105"
          >
            <SparklesIcon />
            <span className="ml-3">Explore AI Diagnostic Tools</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Hero;