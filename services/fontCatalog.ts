import type { FontOption } from '../constants';
import { DEFAULT_ARABIC_FONT_KEY, DEFAULT_FONT_KEY, FONT_OPTIONS } from '../constants';

import markOTUrl from '../fornt/MarkOT.otf?url';
import markOTBlackUrl from '../fornt/MarkOT-Black.otf?url';
import markOTBlackItalicUrl from '../fornt/MarkOT-BlackItalic.otf?url';
import markOTBoldUrl from '../fornt/MarkOT-Bold.otf?url';
import markOTBoldItalicUrl from '../fornt/MarkOT-BoldItalic.otf?url';
import markOTBookUrl from '../fornt/MarkOT-Book.otf?url';
import markOTBookItalicUrl from '../fornt/MarkOT-BookItalic.otf?url';
import markOTHeavyUrl from '../fornt/MarkOT-Heavy.otf?url';
import markOTHeavyItalicUrl from '../fornt/MarkOT-HeavyItalic.otf?url';
import markOTItalicUrl from '../fornt/MarkOT-Italic.otf?url';
import markOTLightUrl from '../fornt/MarkOT-Light.otf?url';
import markOTLightItalicUrl from '../fornt/MarkOT-LightItalic.otf?url';
import markOTMediumUrl from '../fornt/MarkOT-Medium.otf?url';
import markOTMediumItalicUrl from '../fornt/MarkOT-MediumItalic.otf?url';
import dinNextArabicBlackUrl from '../fornt/ArbFONTS-DINNextLTArabic-Black-2.ttf?url';
import dinNextArabicBoldUrl from '../fornt/ArbFONTS-DINNextLTArabic-Bold-2.ttf?url';
import dinNextArabicHeavyUrl from '../fornt/ArbFONTS-DINNextLTArabic-Heavy-1.ttf?url';
import dinNextArabicLightUrl from '../fornt/ArbFONTS-DINNEXTLTARABIC-LIGHT-1.ttf?url';
import dinNextArabicMediumUrl from '../fornt/ArbFONTS-DINNextLTArabic-Medium-2.ttf?url';
import dinNextArabicRegularUrl from '../fornt/ArbFONTS-DINNextLTArabic-Regular-2.ttf?url';
import dinNextArabicUltraLightUrl from '../fornt/ArbFONTS-DINNextLTArabic-UltraLight-1.ttf?url';

export interface LoadedFontOption extends FontOption {
  url: string;
}

const fontUrlMap: Record<string, string> = {
  markot: markOTUrl,
  'markot-black': markOTBlackUrl,
  'markot-black-italic': markOTBlackItalicUrl,
  'markot-bold': markOTBoldUrl,
  'markot-bold-italic': markOTBoldItalicUrl,
  'markot-book': markOTBookUrl,
  'markot-book-italic': markOTBookItalicUrl,
  'markot-heavy': markOTHeavyUrl,
  'markot-heavy-italic': markOTHeavyItalicUrl,
  'markot-italic': markOTItalicUrl,
  'markot-light': markOTLightUrl,
  'markot-light-italic': markOTLightItalicUrl,
  'markot-medium': markOTMediumUrl,
  'markot-medium-italic': markOTMediumItalicUrl,
  'din-next-arabic-black': dinNextArabicBlackUrl,
  'din-next-arabic-bold': dinNextArabicBoldUrl,
  'din-next-arabic-heavy': dinNextArabicHeavyUrl,
  'din-next-arabic-light': dinNextArabicLightUrl,
  'din-next-arabic-medium': dinNextArabicMediumUrl,
  'din-next-arabic-regular': dinNextArabicRegularUrl,
  'din-next-arabic-ultralight': dinNextArabicUltraLightUrl,
};

export const AVAILABLE_FONTS: LoadedFontOption[] = FONT_OPTIONS.map((font) => ({
  ...font,
  url: fontUrlMap[font.key],
}));

export const getFontOption = (key: string) =>
  AVAILABLE_FONTS.find((font) => font.key === key) ??
  AVAILABLE_FONTS.find((font) => font.key === DEFAULT_FONT_KEY) ??
  AVAILABLE_FONTS[0];

export const getDefaultArabicFont = () =>
  AVAILABLE_FONTS.find((font) => font.key === DEFAULT_ARABIC_FONT_KEY) ??
  AVAILABLE_FONTS.find((font) => font.supportsArabic) ??
  AVAILABLE_FONTS[0];
