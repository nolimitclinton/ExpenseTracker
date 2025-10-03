export type Palette = {
  bg: string;
  card: string;
  text: string;
  subtext: string;
  border: string;
  primary: string;
  danger: string;
  warn: string;
  success: string;
  muted: string;
  track: string;
};

export const Colors: Record<'light' | 'dark', Palette> = {
  light: {
    bg: '#F7F9FC',
    card: '#FFFFFF',
    text: '#0F1419',
    subtext: '#6B7280',
    border: '#EEF2F7',
    primary: '#2563EB',
    danger: '#EF4444',
    warn: '#F59E0B',
    success: '#10B981',
    muted: '#9CA3AF',
    track: '#E5E7EB',
  },
  dark: {
    bg: '#0B1220',
    card: '#121A2A',
    text: '#E5E7EB',
    subtext: '#9CA3AF',
    border: '#1F2A44',
    primary: '#60A5FA',
    danger: '#F87171',
    warn: '#FBBF24',
    success: '#34D399',
    muted: '#9CA3AF',
    track: '#26334F',
  },
};