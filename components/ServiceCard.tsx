
import React from 'react';

interface ServiceCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  onClick: () => void;
}

const ServiceCard: React.FC<ServiceCardProps> = ({ icon, title, description, onClick }) => {
  return (
    <div className="bg-white p-8 rounded-lg shadow-lg hover:shadow-2xl transition-shadow duration-300 flex flex-col items-center text-center transform hover:-translate-y-2">
      <div className="bg-primary text-white rounded-full p-4 mb-6 inline-block">
        {icon}
      </div>
      <h3 className="text-2xl font-bold text-secondary mb-3">{title}</h3>
      <p className="text-gray-600 flex-grow mb-6">{description}</p>
      <button 
        onClick={onClick}
        className="mt-auto px-6 py-2 bg-accent text-secondary font-semibold rounded-md hover:bg-amber-400 transition-colors duration-300"
      >
        Learn More
      </button>
    </div>
  );
};

export default ServiceCard;
