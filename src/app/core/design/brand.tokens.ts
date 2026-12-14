/** Brand palette — mirrored in src/styles/_tokens.scss and fed into the PrimeNG preset. */
export const BRAND = {
  bg: '#050B16',
  bgDeep: '#030710',
  card: '#0A1830',
  mid: '#0B1D3A',
  paper: '#F4F1EA',
  coral: '#FF6B4A',
  coralHover: '#FF8266',
  coralPress: '#E85A3A',
  el: '#2F6BFF',
  mist: '#8FA3C0',
  line: 'rgba(143, 163, 192, 0.32)',
  onCoral: '#050B16',
} as const;

export const CORAL_SCALE = {
  50: '#FFF2EE',
  100: '#FFE0D8',
  200: '#FFC3B3',
  300: '#FFA18A',
  400: '#FF8266',
  500: '#FF6B4A',
  600: '#F2552F',
  700: '#CF4322',
  800: '#A6361C',
  900: '#7C2916',
  950: '#4A160B',
} as const;

/** 0 = lightest (text on dark), 950 = deepest navy (page background). */
export const SURFACE_SCALE = {
  0: '#F4F1EA',
  50: '#EDE9E0',
  100: '#DCE3EE',
  200: '#C3CFE1',
  300: '#A8B8CE',
  400: '#8FA3C0',
  500: '#7188A8',
  600: '#526C8F',
  700: '#334F73',
  800: '#173055',
  900: '#0A1830',
  950: '#050B16',
} as const;
