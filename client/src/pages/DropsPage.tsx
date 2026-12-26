import React from 'react';
import { DropsSection } from '../components/drops/DropsSection.js';

export const DropsPage: React.FC = () => {
  return (
    <div className="w-full h-screen max-h-screen overflow-hidden bg-[#0A0A0A] text-[#F0EFDA]">
      <DropsSection />
    </div>
  );
};
