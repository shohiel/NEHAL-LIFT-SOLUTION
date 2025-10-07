import React from 'react';
import { View } from '../types';

interface HeaderProps {
  currentView: View;
  setCurrentView: (view: View) => void;
}

const NavLink: React.FC<{
  label: string;
  isActive: boolean;
  onClick: () => void;
}> = ({ label, isActive, onClick }) => (
  <button
    onClick={onClick}
    className={`px-4 py-2 text-sm font-semibold rounded-md transition-colors duration-300 ${
      isActive
        ? 'text-white bg-primary'
        : 'text-gray-600 hover:bg-gray-200 hover:text-secondary'
    }`}
  >
    {label}
  </button>
);

const Header: React.FC<HeaderProps> = ({ currentView, setCurrentView }) => {
  return (
    <header className="bg-white shadow-md sticky top-0 z-50">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          <div className="flex-shrink-0">
             <button onClick={() => setCurrentView(View.HOME)} className="flex items-center space-x-2">
                <svg className="h-8 w-auto text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 7.5V6.108c0-1.135.845-2.098 1.976-2.192.373-.03.748-.03 1.125 0 1.131.094 1.976 1.057 1.976 2.192V7.5m-9 7.5h18M3.75 12H21m-18 3.75h18M3.75 6.75h18" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 3h18v18H3V3z" />
                </svg>
                <span className="text-2xl font-bold text-secondary">Nehal Elevation Solution</span>
             </button>
          </div>
          <div className="hidden md:block">
            <div className="ml-10 flex items-baseline space-x-2">
              <NavLink
                label="Home"
                isActive={currentView === View.HOME}
                onClick={() => setCurrentView(View.HOME)}
              />
              <NavLink
                label="Installation"
                isActive={currentView === View.INSTALLATION}
                onClick={() => setCurrentView(View.INSTALLATION)}
              />
              <NavLink
                label="Maintenance"
                isActive={currentView === View.MAINTENANCE}
                onClick={() => setCurrentView(View.MAINTENANCE)}
              />
              <NavLink
                label="AI Diagnostics"
                isActive={currentView === View.AI_DIAGNOSTICS}
                onClick={() => setCurrentView(View.AI_DIAGNOSTICS)}
              />
            </div>
          </div>
        </div>
      </nav>
    </header>
  );
};

export default Header;