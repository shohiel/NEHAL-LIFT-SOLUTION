import React from 'react';

const Footer: React.FC = () => {
  return (
    <footer className="bg-secondary text-white">
      <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <p className="text-base text-gray-400">&copy; {new Date().getFullYear()} Nehal Elevation Solution. All rights reserved.</p>
          <p className="mt-2 text-sm text-gray-500">Your trusted partner in vertical transportation.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;