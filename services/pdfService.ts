import {
  PDFDocument,
  cmyk,
  PDFName,
  PDFDict,
  pushGraphicsState,
  popGraphicsState,
  rectangle,
  clip,
  endPath,
} from 'pdf-lib';
import fontkit from '@pdf-lib/fontkit';
import { DesignProperties } from '../types';
import { BRAND_COLORS } from '../constants';
import { logoShapes, logoViewBox } from './logoData';
import { containsArabic, shapeTextForPdf } from './textLayout';

const unitToPoints = (value: number, unit: 'mm' | 'ft') => {
  if (unit === 'ft') {
    return value * 864;
  }
  return value * (72 / 25.4);
};

const hexToCmyk = (hex: string) => {
  const normalizedHex = hex.replace('#', '').toLowerCase();

  if (normalizedHex === 'e60039' || normalizedHex === 'ff004d' || normalizedHex === 'ff004c') {
    return { c: 0, m: 1, y: 0.7, k: 0 };
  }

  let r = 0;
  let g = 0;
  let b = 0;

  if (normalizedHex.length === 3) {
    r = parseInt(normalizedHex[0] + normalizedHex[0], 16) / 255;
    g = parseInt(normalizedHex[1] + normalizedHex[1], 16) / 255;
    b = parseInt(normalizedHex[2] + normalizedHex[2], 16) / 255;
  } else if (normalizedHex.length === 6) {
    r = parseInt(normalizedHex.substring(0, 2), 16) / 255;
    g = parseInt(normalizedHex.substring(2, 4), 16) / 255;
    b = parseInt(normalizedHex.substring(4, 6), 16) / 255;
  }

  const k = 1 - Math.max(r, g, b);
  if (k === 1) {
    return { c: 0, m: 0, y: 0, k: 1 };
  }

  const c = (1 - r - k) / (1 - k);
  const m = (1 - g - k) / (1 - k);
  const y = (1 - b - k) / (1 - k);

  return { c, m, y, k };
};

const CMYK_RED = { c: 0, m: 1, y: 0.7, k: 0 };
const CMYK_WHITE = { c: 0, m: 0, y: 0, k: 0 };

const calculateVCenterOffset = (font: any, fontSizeInPoints: number): number => {
  if (
    typeof font.ascent === 'number' &&
    typeof font.descent === 'number' &&
    typeof font.unitsPerEm === 'number' &&
    font.unitsPerEm > 0
  ) {
    const scale = fontSizeInPoints / font.unitsPerEm;
    return ((font.ascent + font.descent) / 2) * scale;
  }
  if (typeof font.capHeight === 'number' && typeof font.unitsPerEm === 'number' && font.unitsPerEm > 0) {
    console.warn('Could not find ascent/descent font metrics. Falling back to capHeight for vertical centering.');
    const scale = fontSizeInPoints / font.unitsPerEm;
    return (font.capHeight / 2) * scale;
  }
  console.warn('Font metrics not available. Using heuristic for vertical centering.');
  return fontSizeInPoints / 3;
};

export const exportPdfWithEditableText = async (
  design: DesignProperties,
  filename: string,
  fontBytes: ArrayBuffer
): Promise<void> => {
  try {
    const unit = design.unit;
    const fkFont = fontkit.create(new Uint8Array(fontBytes));
    const desiredFontName = fkFont.postscriptName;

    if (!desiredFontName) {
      throw new Error('Could not detect the PostScript name from the font file.');
    }

    const pdfDoc = await PDFDocument.create();
    pdfDoc.registerFontkit(fontkit);
    const customFont = await pdfDoc.embedFont(fontBytes, { subset: false });

    const widthInPoints = unitToPoints(design.signWidth, unit);
    const heightInPoints = unitToPoints(design.signHeight, unit);
    const page = pdfDoc.addPage([widthInPoints, heightInPoints]);

    const primaryCmyk = hexToCmyk(BRAND_COLORS.primary);
    const lightCmyk = hexToCmyk(BRAND_COLORS.textLight);

    page.drawRectangle({
      x: 0,
      y: 0,
      width: widthInPoints,
      height: heightInPoints,
      color: cmyk(primaryCmyk.c, primaryCmyk.m, primaryCmyk.y, primaryCmyk.k),
    });

    page.drawRectangle({
      x: unitToPoints(design.whiteStrip.x, unit),
      y: heightInPoints - unitToPoints(design.whiteStrip.y, unit) - unitToPoints(design.whiteStrip.height, unit),
      width: unitToPoints(design.whiteStrip.width, unit),
      height: unitToPoints(design.whiteStrip.height, unit),
      color: cmyk(lightCmyk.c, lightCmyk.m, lightCmyk.y, lightCmyk.k),
    });

    const logoW = unitToPoints(design.logo.width, unit);
    const logoH = unitToPoints(design.logo.height, unit);
    const logoX = unitToPoints(design.logo.x, unit);
    const logoYBottom = heightInPoints - unitToPoints(design.logo.y, unit) - logoH;
    const originalW = logoViewBox.width;
    const originalH = logoViewBox.height;
    const s = Math.min(logoW / originalW, logoH / originalH);
    const dx = logoX + (logoW - originalW * s) / 2;
    const dy = logoYBottom + (logoH - originalH * s) / 2;

    page.pushOperators(
      pushGraphicsState(),
      rectangle(logoX, logoYBottom, logoW, logoH),
      clip(),
      endPath()
    );

    for (const item of logoShapes) {
      const color = item.color === 'red' ? CMYK_RED : CMYK_WHITE;
      page.drawSvgPath(item.path, {
        x: dx,
        y: dy + logoH,
        scale: s,
        color: cmyk(color.c, color.m, color.y, color.k),
        borderOpacity: 0,
      });
    }

    page.pushOperators(popGraphicsState());

    const { storeName, phoneNumber } = design;
    const storeNameSizePoints = unitToPoints(storeName.fontSize, unit);
    const isStoreNameArabic = storeName.direction === 'rtl' || containsArabic(storeName.text);
    const lines = shapeTextForPdf(storeName.text, isStoreNameArabic).split('\n');
    const lineHeight = storeNameSizePoints * (storeName.lineHeightMultiplier ?? 1.1);
    const totalTextBlockHeight = (lines.length - 1) * lineHeight;
    const baseVCenterOffset = calculateVCenterOffset(customFont, storeNameSizePoints);
    const storeNameY =
      (heightInPoints - unitToPoints(storeName.y, unit)) - baseVCenterOffset + (totalTextBlockHeight / 2);

    lines.forEach((line, index) => {
      const lineWidth = customFont.widthOfTextAtSize(line, storeNameSizePoints);
      let lineX = unitToPoints(storeName.x, unit);

      if (storeName.textAnchor === 'middle') {
        lineX -= lineWidth / 2;
      } else if (storeName.textAnchor === 'end') {
        lineX -= lineWidth;
      } else if (storeName.textAnchor === 'start' && isStoreNameArabic) {
        lineX -= lineWidth;
      }

      page.drawText(line, {
        font: customFont,
        size: storeNameSizePoints,
        x: lineX,
        y: storeNameY - (index * lineHeight),
        color: cmyk(primaryCmyk.c, primaryCmyk.m, primaryCmyk.y, primaryCmyk.k),
      });
    });

    if (phoneNumber.text) {
      const phoneSizePoints = unitToPoints(phoneNumber.fontSize, unit);
      const phoneVCenterOffset = calculateVCenterOffset(customFont, phoneSizePoints);
      const isPhoneArabic = phoneNumber.direction === 'rtl' || containsArabic(phoneNumber.text);
      const phoneText = shapeTextForPdf(phoneNumber.text, isPhoneArabic);
      let phoneX = unitToPoints(phoneNumber.x, unit);

      if (phoneNumber.textAnchor === 'middle') {
        phoneX -= customFont.widthOfTextAtSize(phoneText, phoneSizePoints) / 2;
      } else if (phoneNumber.textAnchor === 'end') {
        phoneX -= customFont.widthOfTextAtSize(phoneText, phoneSizePoints);
      } else if (phoneNumber.textAnchor === 'start' && isPhoneArabic) {
        phoneX -= customFont.widthOfTextAtSize(phoneText, phoneSizePoints);
      }

      page.drawText(phoneText, {
        font: customFont,
        size: phoneSizePoints,
        x: phoneX,
        y: (heightInPoints - unitToPoints(phoneNumber.y, unit)) - phoneVCenterOffset,
        color: cmyk(primaryCmyk.c, primaryCmyk.m, primaryCmyk.y, primaryCmyk.k),
      });
    }

    const intermediateBytes = await pdfDoc.save();
    const pdfDoc2 = await PDFDocument.load(intermediateBytes);
    const context = pdfDoc2.context;
    const targetName = PDFName.of(desiredFontName);

    for (const [, obj] of context.enumerateIndirectObjects()) {
      if (obj instanceof PDFDict) {
        const baseFont = obj.get(PDFName.of('BaseFont'));
        if (baseFont instanceof PDFName) {
          const currentName = baseFont.decodeText();
          if (currentName.startsWith(desiredFontName) && currentName !== desiredFontName) {
            obj.set(PDFName.of('BaseFont'), targetName);
          }
        }

        const fontName = obj.get(PDFName.of('FontName'));
        if (fontName instanceof PDFName) {
          const currentName = fontName.decodeText();
          if (currentName.startsWith(desiredFontName) && currentName !== desiredFontName) {
            obj.set(PDFName.of('FontName'), targetName);
          }
        }
      }
    }

    const finalPdfBytes = await pdfDoc2.save();
    const blob = new Blob([finalPdfBytes], { type: 'application/pdf' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(link.href);
  } catch (error) {
    console.error('Failed to export PDF:', error);
    alert(`An unexpected error occurred during PDF export: ${error instanceof Error ? error.message : globalThis.String(error)}`);
  }
};
