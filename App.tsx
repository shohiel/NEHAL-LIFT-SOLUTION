import React, { useState } from 'react';
import { View } from './types';
import Header from './components/Header';
import Hero from './components/Hero';
import ServiceCard from './components/ServiceCard';
import ContactForm from './components/ContactForm';
import Footer from './components/Footer';
import WrenchIcon from './components/icons/WrenchIcon';
import BuildingIcon from './components/icons/BuildingIcon';
import ClipboardCheckIcon from './components/icons/ClipboardCheckIcon';
import AiDiagnosticsHub from './components/AiDiagnosticsHub';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>(View.HOME);

  const renderContent = () => {
    switch (currentView) {
      case View.INSTALLATION:
        return (
          <div className="py-16 px-4 md:px-8 bg-white">
            <h2 className="text-4xl font-bold text-center text-secondary mb-4">New Lift Installations</h2>
            <p className="text-center max-w-3xl mx-auto text-gray-600 mb-12">From residential homes to commercial skyscrapers, we provide state-of-the-art lift installation services tailored to your needs. Our solutions prioritize safety, efficiency, and modern design.</p>
            <ContactForm subject="New Installation Quote" />
          </div>
        );
      case View.MAINTENANCE:
        return (
          <div className="py-16 px-4 md:px-8 bg-white">
            <h2 className="text-4xl font-bold text-center text-secondary mb-4">Maintenance & Servicing</h2>
            <p className="text-center max-w-3xl mx-auto text-gray-600 mb-12">Ensure the longevity and safety of your elevators with our comprehensive maintenance plans. We offer proactive servicing to prevent issues before they arise.</p>
            <ContactForm subject="Maintenance Plan Inquiry" />
          </div>
        );
      case View.AI_DIAGNOSTICS:
        return (
            <AiDiagnosticsHub />
        );
      case View.HOME:
      default:
        return (
          <>
            <Hero onDiagnoseClick={() => setCurrentView(View.AI_DIAGNOSTICS)} />
            <div id="services" className="py-20 px-4 md:px-8 bg-light">
              <h2 className="text-4xl font-bold text-center text-secondary mb-2">Our Core Services</h2>
              <p className="text-center text-gray-600 mb-12">Comprehensive solutions for every stage of your elevator's lifecycle.</p>
              <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
                <ServiceCard
                  icon={<BuildingIcon />}
                  title="Installation"
                  description="Cutting-edge lift installation for new constructions and modernizations."
                  onClick={() => setCurrentView(View.INSTALLATION)}
                />
                <ServiceCard
                  icon={<ClipboardCheckIcon />}
                  title="Maintenance"
                  description="Proactive maintenance plans to ensure safety, reliability, and compliance."
                  onClick={() => setCurrentView(View.MAINTENANCE)}
                />
                <ServiceCard
                  icon={<WrenchIcon />}
                  title="AI Diagnostic Tools"
                  description="Use our suite of AI-powered tools to diagnose issues, from text descriptions to live video calls."
                  onClick={() => setCurrentView(View.AI_DIAGNOSTICS)}
                />
              </div>
            </div>
          </>
        );
    }
  };

  return (
    <div className="min-h-screen flex flex-col font-sans">
      <Header currentView={currentView} setCurrentView={setCurrentView} />
      <main className="flex-grow">
        {renderContent()}
      </main>
      <Footer />
    </div>
  );
};

export default App;