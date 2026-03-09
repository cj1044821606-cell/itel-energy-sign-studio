import bidiFactory from 'bidi-js';
import { ArabicShaper } from 'arabic-persian-reshaper';

const bidi = bidiFactory();

const ARABIC_REGEX = /[\u0600-\u06FF\u0750-\u077F\u0870-\u089F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;

export const containsArabic = (value: string) => ARABIC_REGEX.test(value);

const reorderRtlVisually = (value: string) => {
  const embedding = bidi.getEmbeddingLevels(value, 'rtl');
  const chars = Array.from(value);
  const mirrored = bidi.getMirroredCharactersMap(value, embedding);

  mirrored.forEach((char, index) => {
    chars[index] = char;
  });

  const flips = bidi.getReorderSegments(value, embedding);
  for (const [start, end] of flips) {
    const reversed = chars.slice(start, end + 1).reverse();
    chars.splice(start, end - start + 1, ...reversed);
  }

  return chars.join('');
};

export const shapeTextForPdf = (value: string, isArabic: boolean) => {
  if (!isArabic) return value;

  return value
    .split('\n')
    .map((line) => {
      const trimmedLine = line.trim();
      if (!trimmedLine) return line;
      const shaped = ArabicShaper.convertArabic(line);
      return reorderRtlVisually(shaped);
    })
    .join('\n');
};
