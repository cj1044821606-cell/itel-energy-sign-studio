export interface RectProperties {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface TextProperties {
  text: string;
  x: number;
  y: number;
  fontSize: number;
  lineHeightMultiplier?: number;
  fontFamily: string;
  textAnchor: 'start' | 'middle' | 'end';
  dominantBaseline?: 'auto' | 'middle' | 'hanging' | 'central';
  direction?: 'ltr' | 'rtl';
  unicodeBidi?: 'normal' | 'embed' | 'bidi-override' | 'plaintext';
  fill: string;
}

export interface LogoProperties extends RectProperties {}

export interface DesignProperties {
  signWidth: number;
  signHeight: number;
  whiteStrip: RectProperties;
  logo: LogoProperties;
  storeName: TextProperties;
  phoneNumber: TextProperties;
  unit: 'mm' | 'ft';
}
