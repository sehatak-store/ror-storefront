import Aura from '@primeuix/themes/aura';
import { definePreset } from '@primeuix/themes';
import { BRAND, CORAL_SCALE, SURFACE_SCALE } from './brand.tokens';

/**
 * PrimeNG is the behaviour/a11y layer only; this preset maps its generated
 * tokens onto the ROR palette so nothing vendor-default (green/emerald) leaks.
 */
export const RorPreset = definePreset(Aura, {
  semantic: {
    primary: {
      ...CORAL_SCALE,
      color: BRAND.coral,
      contrastColor: BRAND.onCoral,
      hoverColor: BRAND.coralHover,
      activeColor: BRAND.coralPress,
    },
    surface: SURFACE_SCALE,
    focusRing: {
      width: '2px',
      style: 'solid',
      color: BRAND.coral,
      offset: '2px',
      shadow: 'none',
    },
    text: {
      color: BRAND.paper,
      hoverColor: BRAND.paper,
      mutedColor: BRAND.mist,
      hoverMutedColor: SURFACE_SCALE[300],
    },
    formField: {
      borderRadius: '14px',
      paddingX: '0.9rem',
      paddingY: '0.65rem',
      background: BRAND.card,
      filledBackground: 'rgba(11, 29, 58, 0.72)',
      filledHoverBackground: 'rgba(11, 29, 58, 0.9)',
      filledFocusBackground: BRAND.card,
      borderColor: BRAND.line,
      hoverBorderColor: 'rgba(143, 163, 192, 0.55)',
      focusBorderColor: BRAND.coral,
      color: BRAND.paper,
      placeholderColor: BRAND.mist,
      iconColor: SURFACE_SCALE[400],
    },
    list: {
      option: {
        borderRadius: '10px',
        focusBackground: 'rgba(255, 107, 74, 0.1)',
        selectedBackground: 'rgba(255, 107, 74, 0.16)',
        selectedFocusBackground: 'rgba(255, 107, 74, 0.22)',
        color: BRAND.paper,
        focusColor: BRAND.paper,
        selectedColor: BRAND.paper,
        selectedFocusColor: BRAND.paper,
      },
    },
    highlight: {
      background: 'rgba(255, 107, 74, 0.16)',
      focusBackground: 'rgba(255, 107, 74, 0.22)',
      color: BRAND.paper,
      focusColor: BRAND.paper,
    },
    overlay: {
      select: {
        background: BRAND.card,
        borderColor: BRAND.line,
        color: BRAND.paper,
        borderRadius: '18px',
        shadow: '0 24px 60px -24px rgba(0, 0, 0, 0.8)',
      },
      modal: {
        background: BRAND.card,
        borderColor: BRAND.line,
        color: BRAND.paper,
        borderRadius: '24px',
      },
    },
    mask: {
      background: 'rgba(3, 7, 16, 0.72)',
    },
  },
  components: {
    button: {
      root: {
        borderRadius: '999px',
        paddingX: '1.4rem',
        paddingY: '0.75rem',
      },
    },
    select: {
      root: {
        borderRadius: '999px',
      },
      dropdown: {
        color: BRAND.mist,
      },
      overlay: {
        borderRadius: '18px',
        background: BRAND.card,
        borderColor: BRAND.line,
      },
    },
    drawer: {
      root: {
        background: BRAND.card,
        borderColor: BRAND.line,
        color: BRAND.paper,
      },
      header: {
        padding: '1.3rem 1.4rem',
      },
      title: {
        fontWeight: '600',
      },
    },
  },
});
