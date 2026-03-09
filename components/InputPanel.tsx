import React from 'react';
import { DimensionsIcon } from './icons/DimensionsIcon';
import { StoreIcon } from './icons/StoreIcon';
import { PhoneIcon } from './icons/PhoneIcon';
import { DownloadIcon } from './icons/DownloadIcon';
import { LayoutIcon } from './icons/LayoutIcon';
import { FontIcon } from './icons/FontIcon';
import type { LoadedFontOption } from '../services/fontCatalog';

interface InputPanelProps {
  width: string;
  setWidth: (value: string) => void;
  height: string;
  setHeight: (value: string) => void;
  storeName: string;
  setStoreName: (value: string) => void;
  phoneNumber: string;
  setPhoneNumber: (value: string) => void;
  unit: 'mm' | 'ft';
  setUnit: (value: 'mm' | 'ft') => void;
  logoScale: number;
  setLogoScale: (value: number) => void;
  showPhone: boolean;
  setShowPhone: (value: boolean) => void;
  whiteStripScale: number;
  setWhiteStripScale: (value: number) => void;
  onExport: () => void;
  isDesignGenerated: boolean;
  isExporting: boolean;
  error: string | null;
  isFontReady: boolean;
  selectedFontKey: string;
  setSelectedFontKey: (value: string) => void;
  availableFonts: LoadedFontOption[];
  isArabicDetected: boolean;
  activeFontName: string;
  arabicPhoneScale: number;
  setArabicPhoneScale: (value: number) => void;
}

export const InputPanel: React.FC<InputPanelProps> = ({
  width, setWidth, height, setHeight, storeName, setStoreName,
  phoneNumber, setPhoneNumber, unit, setUnit, logoScale, setLogoScale,
  showPhone, setShowPhone, whiteStripScale, setWhiteStripScale,
  onExport, isDesignGenerated, isExporting, error,
  isFontReady, selectedFontKey, setSelectedFontKey, availableFonts
  , isArabicDetected, activeFontName, arabicPhoneScale, setArabicPhoneScale
}) => {
  const inputClassName = "w-full px-3 py-2 bg-gray-100 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500";
  
  return (
    <div className="bg-white rounded-lg shadow-lg p-6 flex flex-col h-full overflow-y-auto">
      <div>
        <h2 className="text-xl font-bold text-gray-800">Design Your Sign</h2>
        <p className="text-sm text-gray-500 mt-1">Enter the details below to generate a print-ready design.</p>
      </div>

      <div className="space-y-6 mt-4">
        {/* Section 1: Image & Layout */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-700 flex items-center border-b pb-2 mb-3">
            <LayoutIcon className="w-5 h-5 mr-3 text-gray-500" />
            Image & Layout
          </h3>
          
          {/* Unit Selection */}
          <div className="flex items-center space-x-4">
             <label className="text-sm font-medium text-gray-700">Unit:</label>
             <div className="flex bg-gray-100 rounded-lg p-1">
               <button 
                 onClick={() => setUnit('mm')}
                 className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${unit === 'mm' ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
               >
                 mm
               </button>
               <button 
                 onClick={() => setUnit('ft')}
                 className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${unit === 'ft' ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
               >
                 ft
               </button>
             </div>
          </div>

          <div>
            <label className="flex items-center text-sm font-medium text-gray-700 mb-1">
              <DimensionsIcon className="w-4 h-4 mr-2" />
              Sign Dimensions ({unit})
            </label>
            <div className="flex items-center space-x-2">
              <input
                type="number"
                placeholder="Width"
                value={width}
                onChange={(e) => setWidth(e.target.value)}
                className={inputClassName}
              />
              <span className="text-gray-500">×</span>
              <input
                type="number"
                placeholder="Height"
                value={height}
                onChange={(e) => setHeight(e.target.value)}
                className={inputClassName}
              />
            </div>
          </div>

          <div>
            <label className="flex items-center text-sm font-medium text-gray-700 mb-1">
              Logo Scale ({Math.round(logoScale * 100)}%)
            </label>
            <input 
              type="range"
              min="0.5"
              max="1.5"
              step="0.05"
              value={logoScale}
              onChange={(e) => setLogoScale(parseFloat(e.target.value))}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
            />
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>Small</span>
              <span>Normal</span>
              <span>Large</span>
            </div>
          </div>

          <div>
            <label className="flex items-center text-sm font-medium text-gray-700 mb-1">
              Text Strip Base Height ({Math.round(whiteStripScale * 100)}%)
            </label>
            <input 
              type="range"
              min="0.5"
              max="2.0"
              step="0.1"
              value={whiteStripScale}
              onChange={(e) => setWhiteStripScale(parseFloat(e.target.value))}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
            />
             <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>Thin</span>
              <span>Normal</span>
              <span>Thick</span>
            </div>
          </div>
        </div>
        
        {/* Section 2: Text & Font */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-700 flex items-center border-b pb-2 mb-3">
            <FontIcon className="w-5 h-5 mr-3 text-gray-500" />
            Text & Font
          </h3>

          <div>
            <label htmlFor="font-select" className="block text-sm font-medium text-gray-700 mb-1">
              Font Family
            </label>
            <select
              id="font-select"
              value={selectedFontKey}
              onChange={(e) => setSelectedFontKey(e.target.value)}
              className={inputClassName}
            >
              {availableFonts.map((font) => (
                <option key={font.key} value={font.key}>
                  {font.name}
                </option>
              ))}
            </select>
            <p className="text-xs text-gray-400 mt-1">
              Preview and PDF export will use the selected font.
            </p>
            {isArabicDetected && (
              <p className="text-xs text-indigo-600 mt-1">
                Arabic detected. Layout switched to RTL and active font is {activeFontName}.
              </p>
            )}
          </div>

          {isArabicDetected && (
            <div>
              <label className="flex items-center text-sm font-medium text-gray-700 mb-1">
                Arabic Phone Size ({Math.round(arabicPhoneScale * 100)}%)
              </label>
              <input
                type="range"
                min="0.8"
                max="1.4"
                step="0.05"
                value={arabicPhoneScale}
                onChange={(e) => setArabicPhoneScale(parseFloat(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
              />
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>Smaller</span>
                <span>Default</span>
                <span>Larger</span>
              </div>
            </div>
          )}

          {!isFontReady && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-md p-3 mb-2 text-xs text-yellow-700">
              Selected font is loading. Preview and export will be enabled after it is ready.
            </div>
          )}

          <div>
            <label htmlFor="store-name" className="flex items-center text-sm font-medium text-gray-700 mb-1">
              <StoreIcon className="w-4 h-4 mr-2" />
              Store Name
            </label>
            <textarea
              id="store-name"
              rows={2}
              value={storeName}
              onChange={(e) => setStoreName(e.target.value)}
              className={inputClassName}
              placeholder={showPhone ? "Store name (auto-wraps if long)" : "Store name (press Enter for new line)"}
            />
            <p className="text-xs text-gray-400 mt-1">
              {showPhone 
                ? "If the name is too long, it will automatically wrap to two lines." 
                : "You can manually press Enter to create multiple lines."}
            </p>
          </div>
          <div>
             <div className="flex items-center justify-between mb-1">
              <label htmlFor="phone-number" className="flex items-center text-sm font-medium text-gray-700">
                <PhoneIcon className="w-4 h-4 mr-2" />
                Contact Phone
              </label>
              <div className="flex items-center">
                <input
                  id="show-phone"
                  type="checkbox"
                  checked={showPhone}
                  onChange={(e) => setShowPhone(e.target.checked)}
                  className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded cursor-pointer"
                />
                <label htmlFor="show-phone" className="ml-2 text-xs text-gray-600 cursor-pointer select-none">Show</label>
              </div>
            </div>
            {showPhone && (
              <input
                id="phone-number"
                type="text"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                className={inputClassName}
              />
            )}
          </div>
        </div>
      </div>
      
      {error && (
        <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-3 rounded-md mt-6" role="alert">
          <p className="font-bold">Error</p>
          <p>{error}</p>
        </div>
      )}

      <div className="flex-grow"></div> 

      <div className="pt-4 border-t mt-4">
        <button
          onClick={onExport}
          disabled={!isDesignGenerated || isExporting || !isFontReady}
          className="w-full flex items-center justify-center bg-green-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-colors duration-200 disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          <DownloadIcon className="w-5 h-5 mr-2" />
          {isExporting ? 'Exporting PDF...' : 'Export as PDF'}
        </button>
      </div>
    </div>
  );
};
