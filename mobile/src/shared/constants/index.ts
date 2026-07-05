export const APP_NAME = 'My Apple Pro';
export const KEYBOARD_NAME = 'Apple Pro Keyboard';

export const COLORS = {
  apple: {
    background: '#F2F2F7',
    card: '#FFFFFF',
    primary: '#007AFF',
    secondary: '#8E8E93',
    text: '#000000',
    textSecondary: '#3C3C43',
    separator: '#C6C6C8',
    success: '#34C759',
    warning: '#FF9500',
    danger: '#FF3B30',
  },
  dark: {
    background: '#000000',
    card: '#1C1C1E',
    cardElevated: '#2C2C2E',
    primary: '#0A84FF',
    storeBlue: '#0071E3',
    text: '#FFFFFF',
    textSecondary: '#8E8E93',
    textMuted: '#636366',
    input: '#2C2C2E',
    border: '#38383A',
    separator: '#2C2C2E',
    success: '#30D158',
    warning: '#FF9F0A',
    danger: '#FF453A',
  },
  keyboard: {
    keyBackground: '#FFFFFF',
    keyBackgroundDark: '#6B6B6B',
    keySpecial: '#ABB0BC',
    keySpecialDark: '#464646',
    background: '#D1D4D9',
    backgroundDark: '#2B2B2B',
    keyText: '#000000',
    keyTextDark: '#FFFFFF',
    accent: '#007AFF',
  },
} as const;

export const STORAGE_KEYS = {
  SESSION: 'myapplepro.session',
  DEVICE_ID: 'myapplepro.device_id',
  KEYBOARD_ENABLED: 'myapplepro.keyboard_enabled',
  PENDING_LOGS: 'myapplepro.pending_logs',
  USER_ONBOARDING_DONE: 'myapplepro.user_onboarding_done',
} as const;

export const DEFAULT_ADMIN_PASSWORD = '12345';
export const DEFAULT_USER_PASSWORD = '0000';

export const APP_GROUP_ID = 'group.com.myapplepro.shared';
