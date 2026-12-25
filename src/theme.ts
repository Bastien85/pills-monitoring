export const colors = {
  background: '#F6F4FF',
  surface: '#FFFFFF',
  primary: '#6C4DF6',
  primaryDark: '#4A2FC4',
  primarySurface: '#E9E4FF',
  onPrimary: '#FFFFFF',
  text: '#1F1B3A',
  textMuted: '#6F6B85',
  danger: '#C42F4B',
  dangerSurface: '#FFE3E8',
  success: '#0B7A55',
  successSurface: '#DDF7EC',
} as const;

export const medicationColors = {
  coral: '#FF6B81',
  orange: '#FF9F43',
  green: '#2EC4A0',
  blue: '#3D9BFF',
  violet: '#8B6CFF',
  pink: '#E56BD6',
} as const;

export type MedicationColor = keyof typeof medicationColors;
