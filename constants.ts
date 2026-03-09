export const BRAND_COLORS = {
  primary: '#e60039', // As per updated itel brand guidelines
  textLight: '#FFFFFF',
  textDark: '#1F2937',
};

export interface FontOption {
  key: string;
  name: string;
  fontFamily: string;
  supportsArabic?: boolean;
}

export const FONT_OPTIONS: FontOption[] = [
  { key: 'markot', name: 'Mark OT', fontFamily: 'MarkOTRegular, sans-serif' },
  { key: 'markot-black', name: 'Mark OT Black', fontFamily: 'MarkOTBlack, sans-serif' },
  { key: 'markot-black-italic', name: 'Mark OT Black Italic', fontFamily: 'MarkOTBlackItalic, sans-serif' },
  { key: 'markot-bold', name: 'Mark OT Bold', fontFamily: 'MarkOTBold, sans-serif' },
  { key: 'markot-bold-italic', name: 'Mark OT Bold Italic', fontFamily: 'MarkOTBoldItalic, sans-serif' },
  { key: 'markot-book', name: 'Mark OT Book', fontFamily: 'MarkOTBook, sans-serif' },
  { key: 'markot-book-italic', name: 'Mark OT Book Italic', fontFamily: 'MarkOTBookItalic, sans-serif' },
  { key: 'markot-heavy', name: 'Mark OT Heavy', fontFamily: 'MarkOTHeavy, sans-serif' },
  { key: 'markot-heavy-italic', name: 'Mark OT Heavy Italic', fontFamily: 'MarkOTHeavyItalic, sans-serif' },
  { key: 'markot-italic', name: 'Mark OT Italic', fontFamily: 'MarkOTItalic, sans-serif' },
  { key: 'markot-light', name: 'Mark OT Light', fontFamily: 'MarkOTLight, sans-serif' },
  { key: 'markot-light-italic', name: 'Mark OT Light Italic', fontFamily: 'MarkOTLightItalic, sans-serif' },
  { key: 'markot-medium', name: 'Mark OT Medium', fontFamily: 'MarkOTMedium, sans-serif' },
  { key: 'markot-medium-italic', name: 'Mark OT Medium Italic', fontFamily: 'MarkOTMediumItalic, sans-serif' },
  { key: 'din-next-arabic-regular', name: 'DIN Next LT Arabic Regular', fontFamily: 'DINNextLTArabicRegular, sans-serif', supportsArabic: true },
  { key: 'din-next-arabic-medium', name: 'DIN Next LT Arabic Medium', fontFamily: 'DINNextLTArabicMedium, sans-serif', supportsArabic: true },
  { key: 'din-next-arabic-bold', name: 'DIN Next LT Arabic Bold', fontFamily: 'DINNextLTArabicBold, sans-serif', supportsArabic: true },
  { key: 'din-next-arabic-heavy', name: 'DIN Next LT Arabic Heavy', fontFamily: 'DINNextLTArabicHeavy, sans-serif', supportsArabic: true },
  { key: 'din-next-arabic-black', name: 'DIN Next LT Arabic Black', fontFamily: 'DINNextLTArabicBlack, sans-serif', supportsArabic: true },
  { key: 'din-next-arabic-light', name: 'DIN Next LT Arabic Light', fontFamily: 'DINNextLTArabicLight, sans-serif', supportsArabic: true },
  { key: 'din-next-arabic-ultralight', name: 'DIN Next LT Arabic UltraLight', fontFamily: 'DINNextLTArabicUltraLight, sans-serif', supportsArabic: true },
];

export const DEFAULT_FONT_KEY = 'markot-heavy-italic';
export const DEFAULT_ARABIC_FONT_KEY = 'din-next-arabic-regular';
