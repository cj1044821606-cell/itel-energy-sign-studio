import React from 'react';
import { BRAND_COLORS } from '../constants';

export const Header: React.FC = () => {
  return (
    <header className="bg-white shadow-md">
      <div className="container mx-auto px-4 md:px-8 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold" style={{color: BRAND_COLORS.primary}}>
            itel Energy Sign Generator
          </h1>
          <p className="text-sm text-gray-500">Automated design for your storefront</p>
        </div>
        <div className="w-12 h-12 flex items-center justify-center rounded-full" style={{backgroundColor: BRAND_COLORS.primary}}>
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
        </div>
      </div>
    </header>
  );
};
