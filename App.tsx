import React, { useState, useRef, useCallback, useEffect } from 'react';
import { Header } from './components/Header';
import { InputPanel } from './components/InputPanel';
import { PreviewPanel } from './components/PreviewPanel';
import type { DesignProperties, TextProperties } from './types';
import { exportPdfWithEditableText } from './services/pdfService';
import { BRAND_COLORS, DEFAULT_FONT_KEY } from './constants';
import { AVAILABLE_FONTS, getDefaultArabicFont, getFontOption } from './services/fontCatalog';
import { containsArabic } from './services/textLayout';

const measureTextWidth = (text: string, fontSize: number, fontFamily: string) => {
  if (typeof document === 'undefined') return text.length * fontSize * 0.6;

  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');
  if (!context) return text.length * fontSize * 0.6;

  context.font = `${fontSize}px ${fontFamily}`;
  return context.measureText(text).width;
};

const fitFontSizeToWidth = (
  lines: string[],
  initialFontSize: number,
  maxWidth: number,
  fontFamily: string,
  minFontSize: number
) => {
  let nextFontSize = initialFontSize;

  while (
    nextFontSize > minFontSize &&
    lines.some((line) => measureTextWidth(line, nextFontSize, fontFamily) > maxWidth)
  ) {
    nextFontSize -= Math.max(initialFontSize * 0.02, 1);
  }

  return Math.max(nextFontSize, minFontSize);
};

const fitFontSizeToHeight = (
  lineCount: number,
  maxHeight: number,
  lineHeightMultiplier: number,
  minFontSize: number
) => {
  const divisor = 1 + Math.max(0, lineCount - 1) * lineHeightMultiplier;
  return Math.max(maxHeight / divisor, minFontSize);
};

const getArabicVerticalOffset = (
  whiteStripHeight: number,
  fontSize: number,
  mode: 'centered' | 'split'
) => {
  const stripBasedOffset = whiteStripHeight * (mode === 'centered' ? 0.075 : 0.05);
  const fontBasedOffset = fontSize * (mode === 'centered' ? 0.16 : 0.11);
  return Math.max(stripBasedOffset, fontBasedOffset);
};

const splitStoreNameForPhone = (value: string, isArabic: boolean) => {
  const cleanName = value.replace(/\s+/g, ' ').trim();
  const wrapThreshold = isArabic ? 24 : 15;
  if (cleanName.length <= wrapThreshold) return cleanName;

  const middle = Math.floor(cleanName.length / 2);
  const before = cleanName.lastIndexOf(' ', middle);
  const after = cleanName.indexOf(' ', middle + 1);

  let splitIndex = -1;
  if (before === -1 && after === -1) {
    splitIndex = middle;
  } else if (before === -1) {
    splitIndex = after;
  } else if (after === -1) {
    splitIndex = before;
  } else {
    splitIndex = middle - before < after - middle ? before : after;
  }

  return `${cleanName.substring(0, splitIndex).trim()}\n${cleanName.substring(splitIndex).trim()}`;
};

const App: React.FC = () => {
  const [width, setWidth] = useState('5000');
  const [height, setHeight] = useState('1250');
  const [unit, setUnit] = useState<'mm' | 'ft'>('mm');
  const [logoScale, setLogoScale] = useState(1.0);
  const [whiteStripScale, setWhiteStripScale] = useState(1.0);

  const [storeName, setStoreName] = useState('RS SOLAR');
  const [phoneNumber, setPhoneNumber] = useState('0300-3123076');
  const [showPhone, setShowPhone] = useState(true);
  const [selectedFontKey, setSelectedFontKey] = useState(DEFAULT_FONT_KEY);
  const [arabicPhoneScale, setArabicPhoneScale] = useState(1.15);

  const [design, setDesign] = useState<DesignProperties | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [isFontReady, setIsFontReady] = useState(false);
  const fontBufferRef = useRef<Record<string, ArrayBuffer>>({});

  const svgRef = useRef<SVGSVGElement>(null);
  const isArabicContent = containsArabic(storeName);
  const selectedFont = getFontOption(selectedFontKey);
  const activeFont = isArabicContent && !selectedFont.supportsArabic
    ? getDefaultArabicFont()
    : selectedFont;

  useEffect(() => {
    if (isArabicContent && !selectedFont.supportsArabic) {
      setSelectedFontKey(getDefaultArabicFont().key);
    }
  }, [isArabicContent, selectedFont]);

  useEffect(() => {
    const loadFont = async () => {
      try {
        setIsFontReady(false);
        const response = await fetch(activeFont.url);
        if (!response.ok) throw new Error(`Failed to fetch font: ${response.statusText}`);

        const buffer = await response.arrayBuffer();
        fontBufferRef.current[activeFont.key] = buffer;

        const blob = new Blob([buffer], { type: 'font/otf' });
        const reader = new FileReader();
        reader.onload = () => {
          const dataUrl = reader.result as string;
          const styleId = `font-face-${activeFont.key}`;
          let style = document.getElementById(styleId) as HTMLStyleElement | null;
          if (!style) {
            style = document.createElement('style');
            style.id = styleId;
            document.head.appendChild(style);
          }
          const fontFamilyName = activeFont.fontFamily.split(',')[0].trim();
          const fontFormat = activeFont.url.toLowerCase().endsWith('.ttf') ? 'truetype' : 'opentype';
          style.innerHTML = `
            @font-face {
              font-family: '${fontFamilyName}';
              src: url('${dataUrl}') format('${fontFormat}');
              font-weight: normal;
              font-style: normal;
            }
          `;
          document.fonts.load(`1em ${fontFamilyName}`).then(() => {
            setError(null);
            setIsFontReady(true);
          }).catch((err) => {
            console.warn('Font loading check failed, but style injected', err);
            setError(null);
            setIsFontReady(true);
          });
        };
        reader.readAsDataURL(blob);
      } catch (err) {
        console.error('Critical Error: Failed to load custom font.', err);
        setError(`Font failed to load: ${activeFont.name}`);
      }
    };

    loadFont();
  }, [activeFont]);

  const handleUnitChange = (newUnit: 'mm' | 'ft') => {
    if (newUnit === unit) return;

    const numWidth = parseFloat(width);
    const numHeight = parseFloat(height);

    if (!isNaN(numWidth) && !isNaN(numHeight)) {
      if (newUnit === 'ft') {
        setWidth((numWidth / 304.8).toFixed(2));
        setHeight((numHeight / 304.8).toFixed(2));
      } else {
        setWidth(Math.round(numWidth * 304.8).toString());
        setHeight(Math.round(numHeight * 304.8).toString());
      }
    }
    setUnit(newUnit);
  };

  const generateDesign = useCallback(() => {
    if (!error?.includes('Font')) {
      setError(null);
    }

    const numWidth = parseFloat(width);
    const numHeight = parseFloat(height);

    if (isNaN(numWidth) || isNaN(numHeight) || numWidth <= 0 || numHeight <= 0) {
      setError('Please enter valid, positive numbers for dimensions.');
      setDesign(null);
      return;
    }

    if (!storeName.trim()) {
      setError('Please enter a store name.');
      setDesign(null);
      return;
    }

    const ITEL_LOGO_ASPECT_RATIO = 4.2155;
    const TOTAL_WIDTH_IN_A = 25.0;
    const BASE_WHITE_STRIP_HEIGHT_IN_A = 1.5;

    const A = numWidth / TOTAL_WIDTH_IN_A;
    const isPhoneVisible = showPhone && phoneNumber.trim().length > 0;
    const finalStoreName = isPhoneVisible ? splitStoreNameForPhone(storeName, isArabicContent) : storeName.trim();
    const numberOfLines = finalStoreName.split('\n').length;
    const lineMultiplier = 1 + (numberOfLines - 1) * 0.85;
    const minVerticalMargin = A;
    const minRedAreaHeight = numHeight * 0.25;
    const requestedWhiteStripHeight = BASE_WHITE_STRIP_HEIGHT_IN_A * A * whiteStripScale * lineMultiplier;
    const maxWhiteStripHeight = Math.max(numHeight - minRedAreaHeight, numHeight * 0.15);
    const whiteStripHeight = Math.min(requestedWhiteStripHeight, maxWhiteStripHeight);
    const redAreaHeight = Math.max(numHeight - whiteStripHeight, minRedAreaHeight);
    const whiteStripY = numHeight - whiteStripHeight;
    const horizontalMargin = 2 * A;

    let baseLogoWidth = Math.max(numWidth - (2 * horizontalMargin), numWidth * 0.2);
    let baseLogoHeight = baseLogoWidth / ITEL_LOGO_ASPECT_RATIO;
    const maxLogoHeight = Math.max(redAreaHeight - (2 * minVerticalMargin), redAreaHeight * 0.4);

    if (baseLogoHeight > maxLogoHeight) {
      baseLogoHeight = maxLogoHeight;
      baseLogoWidth = baseLogoHeight * ITEL_LOGO_ASPECT_RATIO;
    }

    const finalLogoWidth = baseLogoWidth * logoScale;
    const finalLogoHeight = baseLogoHeight * logoScale;
    const logoX = (numWidth - finalLogoWidth) / 2;
    const logoY = (redAreaHeight - finalLogoHeight) / 2;
    const textCenterY = whiteStripY + (whiteStripHeight / 2);
    const storeNameTextMargin = 0.1 * A;
    const effectiveSingleLineHeight = whiteStripHeight / lineMultiplier;
    const initialStoreNameFontSize = Math.max(effectiveSingleLineHeight - (2 * storeNameTextMargin), A * 0.28);

    let storeNameProps: TextProperties;
    let phoneNumberProps: TextProperties;

    const commonTextProps = {
      fontFamily: activeFont.fontFamily,
      lineHeightMultiplier: isArabicContent ? 0.92 : 1.1,
      dominantBaseline: 'central' as 'central',
      direction: isArabicContent ? 'rtl' as const : 'ltr' as const,
      unicodeBidi: isArabicContent ? 'plaintext' as const : 'normal' as const,
      fill: BRAND_COLORS.primary,
    };

    if (!isPhoneVisible) {
      const storeLines = finalStoreName.split('\n');
      const storeNameFontSize = fitFontSizeToWidth(
        storeLines,
        initialStoreNameFontSize,
        numWidth - (4 * A),
        activeFont.fontFamily,
        A * 0.28
      );
      const centeredArabicOffset = isArabicContent
        ? getArabicVerticalOffset(whiteStripHeight, storeNameFontSize, 'centered')
        : 0;

      storeNameProps = {
        ...commonTextProps,
        text: finalStoreName,
        x: numWidth / 2,
        y: textCenterY - centeredArabicOffset,
        fontSize: storeNameFontSize,
        textAnchor: 'middle',
      };
      phoneNumberProps = {
        ...storeNameProps,
        text: '',
        fontSize: 0,
      };
    } else {
      const leftMargin = 2 * A;
      const rightMargin = 2 * A;
      const storeLines = finalStoreName.split('\n');
      const arabicVerticalPadding = isArabicContent ? whiteStripHeight * 0.16 : storeNameTextMargin;
      const availableTextHeight = Math.max(whiteStripHeight - (2 * arabicVerticalPadding), A * 0.2);
      const storeMaxWidth = numWidth * (isArabicContent ? 0.62 : 0.52);
      const phoneMaxWidth = numWidth * (isArabicContent ? 0.36 : 0.3);
      const storeHeightFit = fitFontSizeToHeight(
        storeLines.length,
        availableTextHeight,
        commonTextProps.lineHeightMultiplier ?? 1.1,
        A * (isArabicContent ? 0.22 : 0.24)
      );
      const storeNameFontSize = fitFontSizeToWidth(
        storeLines,
        Math.min(initialStoreNameFontSize, storeHeightFit),
        storeMaxWidth,
        activeFont.fontFamily,
        A * (isArabicContent ? 0.22 : 0.24)
      );
      const phoneHeightFit = fitFontSizeToHeight(
        1,
        availableTextHeight,
        commonTextProps.lineHeightMultiplier ?? 1.1,
        A * 0.14
      );
      const phoneInitialSize = isArabicContent
        ? phoneHeightFit * arabicPhoneScale
        : storeNameFontSize * 0.5;
      const phoneNumberFontSize = fitFontSizeToWidth(
        [phoneNumber],
        Math.min(phoneInitialSize, phoneHeightFit),
        phoneMaxWidth,
        activeFont.fontFamily,
        A * 0.14
      );
      const splitArabicStoreOffset = isArabicContent
        ? getArabicVerticalOffset(whiteStripHeight, storeNameFontSize, 'split')
        : 0;
      const splitArabicPhoneOffset = isArabicContent
        ? getArabicVerticalOffset(whiteStripHeight, phoneNumberFontSize, 'split')
        : 0;

      storeNameProps = {
        ...commonTextProps,
        text: finalStoreName,
        x: numWidth - rightMargin,
        y: textCenterY - splitArabicStoreOffset,
        fontSize: storeNameFontSize,
        textAnchor: isArabicContent ? 'start' : 'end',
      };
      phoneNumberProps = {
        ...commonTextProps,
        direction: 'ltr',
        unicodeBidi: 'normal',
        lineHeightMultiplier: 1,
        text: phoneNumber,
        x: leftMargin,
        y: textCenterY - splitArabicPhoneOffset,
        fontSize: phoneNumberFontSize,
        textAnchor: 'start',
      };
    }

    const newDesign: DesignProperties = {
      signWidth: numWidth,
      signHeight: numHeight,
      unit,
      whiteStrip: {
        x: 0,
        y: whiteStripY,
        width: numWidth,
        height: whiteStripHeight,
      },
      logo: {
        x: logoX,
        y: logoY,
        width: finalLogoWidth,
        height: finalLogoHeight,
      },
      storeName: storeNameProps,
      phoneNumber: phoneNumberProps,
    };

    setDesign(newDesign);
  }, [width, height, storeName, phoneNumber, unit, logoScale, showPhone, whiteStripScale, error, activeFont, isArabicContent, arabicPhoneScale]);

  useEffect(() => {
    generateDesign();
  }, [generateDesign]);

  const handleExport = async () => {
    if (design) {
      const selectedFontBuffer = fontBufferRef.current[activeFont.key];
      if (!selectedFontBuffer) {
        alert(`Font is not loaded yet: ${activeFont.name}`);
        return;
      }
      setIsExporting(true);
      try {
        await exportPdfWithEditableText(
          design,
          'itel-energy-sign.pdf',
          selectedFontBuffer
        );
      } finally {
        setIsExporting(false);
      }
    } else {
      alert('Please generate a design first before exporting.');
    }
  };

  return (
    <div className="min-h-screen flex flex-col font-sans text-gray-800">
      <Header />
      <main className="flex-grow container mx-auto p-4 md:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1">
            <InputPanel
              width={width}
              setWidth={setWidth}
              height={height}
              setHeight={setHeight}
              storeName={storeName}
              setStoreName={setStoreName}
              phoneNumber={phoneNumber}
              setPhoneNumber={setPhoneNumber}
              unit={unit}
              setUnit={handleUnitChange}
              logoScale={logoScale}
              setLogoScale={setLogoScale}
              showPhone={showPhone}
              setShowPhone={setShowPhone}
              whiteStripScale={whiteStripScale}
              setWhiteStripScale={setWhiteStripScale}
              onExport={handleExport}
              isDesignGenerated={!!design}
              isExporting={isExporting}
              error={error}
              isFontReady={isFontReady}
              selectedFontKey={selectedFontKey}
              setSelectedFontKey={setSelectedFontKey}
              availableFonts={AVAILABLE_FONTS}
              isArabicDetected={isArabicContent}
              activeFontName={activeFont.name}
              arabicPhoneScale={arabicPhoneScale}
              setArabicPhoneScale={setArabicPhoneScale}
            />
          </div>
          <div className="lg:col-span-2 relative">
            {!isFontReady && !error && (
              <div className="absolute inset-0 bg-white/80 z-10 flex items-center justify-center rounded-lg">
                <div className="text-indigo-600 font-semibold animate-pulse">Loading font...</div>
              </div>
            )}
            <PreviewPanel ref={svgRef} design={design} />
          </div>
        </div>
      </main>
      <footer className="text-center p-4 text-gray-500 text-sm">
        <p>&copy; {new Date().getFullYear()} itel Energy Sign Generator. All Rights Reserved.</p>
      </footer>
    </div>
  );
};

export default App;
