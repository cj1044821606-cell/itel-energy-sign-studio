import React, { forwardRef } from 'react';
import type { DesignProperties } from '../types';
import { BRAND_COLORS } from '../constants';
import { logoSvgUrl } from '../services/logoData';

interface PreviewPanelProps {
  design: DesignProperties | null;
}

const ItelEnergyLogo: React.FC<{ x: number; y: number; width: number; height: number; }> = ({ x, y, width, height }) => (
  <image
    x={x}
    y={y}
    width={width}
    height={height}
    href={logoSvgUrl}
    preserveAspectRatio="xMidYMid meet"
  />
);

interface MultilineTextProps extends React.SVGProps<SVGTextElement> {
  text: string;
  x: number;
  y: number;
  fontSize: number;
  lineHeightMultiplier?: number;
}

const MultilineText: React.FC<MultilineTextProps> = ({ text, x, y, fontSize, lineHeightMultiplier = 1.1, ...props }) => {
  const lines = text.split('\n');
  const lineHeight = fontSize * lineHeightMultiplier;
  const totalHeight = (lines.length - 1) * lineHeight;
  
  // y is the vertical center of the text block. 
  // We need to find the start Y such that the block is centered.
  // Standard SVG dominant-baseline="central" centers the specific line.
  // If we have multiple lines, we shift the first line up by half the total height added by extra lines.
  const startY = y - (totalHeight / 2);

  return (
    <text x={x} y={startY} fontSize={fontSize} {...props}>
      {lines.map((line, i) => (
        <tspan 
          key={i} 
          x={x} 
          dy={i === 0 ? 0 : lineHeight}
        >
          {line}
        </tspan>
      ))}
    </text>
  );
};


export const PreviewPanel = forwardRef<SVGSVGElement, PreviewPanelProps>(({ design }, ref) => {
  return (
    <div className="bg-white rounded-lg shadow-lg p-6 flex flex-col h-full">
      <h2 className="text-xl font-bold text-gray-800 mb-4">Design Preview</h2>
      <div className="flex-grow w-full bg-gray-200 rounded-md flex items-center justify-center p-4 min-h-[300px] lg:min-h-[400px]">
        {design ? (
          <svg
            ref={ref}
            xmlns="http://www.w3.org/2000/svg"
            viewBox={`0 0 ${design.signWidth} ${design.signHeight}`}
            className="w-full h-auto shadow-md"
            style={{ aspectRatio: `${design.signWidth} / ${design.signHeight}` }}
          >
            <rect width={design.signWidth} height={design.signHeight} fill={BRAND_COLORS.primary} />
            
            <rect 
              x={design.whiteStrip.x}
              y={design.whiteStrip.y}
              width={design.whiteStrip.width}
              height={design.whiteStrip.height}
              fill={BRAND_COLORS.textLight}
            />

            <ItelEnergyLogo 
              x={design.logo.x} 
              y={design.logo.y} 
              width={design.logo.width} 
              height={design.logo.height}
            />
            
            <MultilineText
              text={design.storeName.text}
              x={design.storeName.x}
              y={design.storeName.y}
              fontSize={design.storeName.fontSize}
              lineHeightMultiplier={design.storeName.lineHeightMultiplier}
              fontFamily={design.storeName.fontFamily}
              style={{ fontFamily: design.storeName.fontFamily }}
              fill={design.storeName.fill}
              textAnchor={design.storeName.textAnchor}
              dominantBaseline={design.storeName.dominantBaseline || 'auto'}
              direction={design.storeName.direction}
              unicodeBidi={design.storeName.unicodeBidi}
            />

            {design.phoneNumber.text && (
              <text
                x={design.phoneNumber.x}
                y={design.phoneNumber.y}
                fontSize={design.phoneNumber.fontSize}
                fontFamily={design.phoneNumber.fontFamily}
                style={{ fontFamily: design.phoneNumber.fontFamily }}
                fill={design.phoneNumber.fill}
                textAnchor={design.phoneNumber.textAnchor}
                dominantBaseline={design.phoneNumber.dominantBaseline || 'auto'}
                direction={design.phoneNumber.direction}
                unicodeBidi={design.phoneNumber.unicodeBidi}
              >
                {design.phoneNumber.text}
              </text>
            )}
          </svg>
        ) : (
          <div className="text-center text-gray-500">
            <p className="font-semibold">Your design will appear here</p>
            <p className="text-sm">Enter details to see a live preview</p>
          </div>
        )}
      </div>
    </div>
  );
});
