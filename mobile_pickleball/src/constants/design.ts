export const Brand = {
  navy: '#062A45',
  navySoft: '#0B3A5B',
  teal: '#0F766E',
  tealLight: '#E7F6F3',
  lime: '#B8E34A',
  gold: '#D6A52C',
  red: '#DC2626',
  ink: '#132238',
  muted: '#64748B',
  line: '#E7ECF1',
  surface: '#FFFFFF',
  canvas: '#F6F8FA',
  success: '#15803D',
} as const;

export const Radius = {
  small: 10,
  medium: 16,
  large: 24,
  pill: 999,
} as const;

export const Shadow = {
  card: {
    shadowColor: '#071827',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
} as const;
