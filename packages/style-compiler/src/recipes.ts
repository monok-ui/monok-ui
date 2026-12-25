import type { ComponentRecipe } from './ir.js';

export const buttonRecipe: ComponentRecipe = {
  scope: 'button',
  parts: {
    root: {
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexDirection: 'row',
      gap: 6,
      height: 36,
      paddingHorizontal: 16,
      borderRadius: '$radius.button',
      borderWidth: 1,
      borderColor: 'transparent',
      fontSize: 13,
      fontWeight: '600',
      letterSpacing: -0.15,
      $web: {
        appearance: 'none',
        cursor: 'pointer',
        'user-select': 'none',
        'font-family': 'var(--mk-font-sans)',
        'white-space': 'nowrap',
        transition:
          'transform 200ms var(--mk-ease-bouncy), filter 180ms ease, background 260ms ease, border-color 180ms ease, opacity 180ms ease',
      },
    },
    label: {
      fontSize: 13,
      fontWeight: '600',
      letterSpacing: -0.15,
    },
  },
  variants: {
    variant: {
      primary: {
        root: {
          backgroundColor: '$color.primary',
          color: '$color.primaryFg',
          elevation: '$elevation.primaryButton',
          $web: {
            background: 'linear-gradient(180deg, var(--mk-primary-top) 0%, var(--mk-primary-bottom) 100%)',
            'box-shadow': 'var(--mk-shadow-primary-btn)',
          },
        },
        label: { color: '$color.primaryFg' },
      },
      ink: {
        root: {
          backgroundColor: '$color.inkBottom',
          color: '$color.inkFg',
          elevation: '$elevation.inkButton',
          $web: {
            background: 'linear-gradient(180deg, var(--mk-ink-top) 0%, var(--mk-ink-bottom) 100%)',
            'box-shadow': 'var(--mk-shadow-ink-btn)',
          },
        },
        label: { color: '$color.inkFg' },
      },
      surface: {
        root: {
          backgroundColor: '$color.surface',
          color: '$color.fgPrimary',
          borderColor: '$color.border',
          elevation: '$elevation.card',
          $web: {
            'box-shadow': 'var(--mk-shadow-card)',
          },
        },
        label: { color: '$color.fgPrimary' },
      },
      ghost: {
        root: {
          backgroundColor: 'transparent',
          color: '$color.fgSecondary',
        },
        label: { color: '$color.fgSecondary' },
      },
    },
    size: {
      sm: {
        root: { height: 30, paddingHorizontal: 12, fontSize: 12 },
        label: { fontSize: 12 },
      },
      md: {
        root: { height: 36, paddingHorizontal: 16, fontSize: 13 },
        label: { fontSize: 13 },
      },
      lg: {
        root: { height: 42, paddingHorizontal: 20, fontSize: 14 },
        label: { fontSize: 14 },
      },
    },
  },
  states: {
    done: {
      root: {
        backgroundColor: '$color.success',
        color: '#FFFFFF',
        $web: {
          background: 'linear-gradient(180deg, var(--mk-success-top) 0%, var(--mk-success-bottom) 100%)',
        },
      },
      label: { color: '#FFFFFF' },
    },
    disabled: {
      root: {
        opacity: 0.48,
        $web: { cursor: 'not-allowed', 'pointer-events': 'none' },
      },
    },
    pressed: {
      root: {
        $web: { transform: 'scale(0.96)', filter: 'brightness(0.96)' },
      },
    },
  },
};

export const switchRecipe: ComponentRecipe = {
  scope: 'switch',
  parts: {
    root: {
      display: 'inline-flex',
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      $web: { cursor: 'pointer', 'user-select': 'none' },
    },
    track: {
      width: 50,
      height: 30,
      padding: 3,
      borderRadius: '$radius.pill',
      backgroundColor: '$color.well',
      justifyContent: 'center',
      $web: {
        border: 'none',
        display: 'inline-flex',
        'align-items': 'center',
        'box-shadow': 'var(--mk-shadow-groove)',
        transition: 'background 280ms var(--mk-ease-snappy)',
      },
    },
    thumb: {
      width: 24,
      height: 24,
      borderRadius: '$radius.pill',
      backgroundColor: '#FFFFFF',
      elevation: '$elevation.thumb',
      $web: {
        display: 'block',
        'box-shadow': 'var(--mk-shadow-thumb)',
        transition: 'transform 380ms var(--mk-ease-bouncy), width 180ms ease',
      },
    },
    label: {
      fontSize: 13,
      fontWeight: '600',
      color: '$color.fgPrimary',
    },
  },
  states: {
    checked: {
      track: {
        backgroundColor: '$color.success',
      },
      thumb: {
        $web: { transform: 'translateX(20px)' },
      },
    },
    disabled: {
      root: {
        opacity: 0.45,
        $web: { cursor: 'not-allowed', 'pointer-events': 'none' },
      },
    },
  },
};

export const dialogRecipe: ComponentRecipe = {
  scope: 'dialog',
  parts: {
    backdrop: {
      backgroundColor: '$color.backdrop',
      $web: {
        position: 'fixed',
        inset: '0',
        display: 'grid',
        'place-items': 'center',
        'z-index': 1000,
        padding: '16px',
        transition: 'opacity 260ms ease',
      },
      $rn: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        justifyContent: 'flex-end',
      },
    },
    content: {
      backgroundColor: '$color.surface',
      color: '$color.fgPrimary',
      borderWidth: 1,
      borderColor: '$color.border',
      borderRadius: '$radius.card',
      padding: 20,
      elevation: '$elevation.floating',
      $web: {
        width: 'min(440px, 100%)',
        'box-shadow': 'var(--mk-shadow-floating)',
        transition: 'transform 380ms var(--mk-ease-sheet), opacity 240ms ease',
      },
      $rn: {
        borderBottomLeftRadius: 0,
        borderBottomRightRadius: 0,
        paddingTop: 10,
        paddingBottom: 28,
      },
    },
    title: {
      fontSize: 16,
      fontWeight: '700',
      color: '$color.fgPrimary',
      letterSpacing: -0.3,
    },
    description: {
      fontSize: 13,
      color: '$color.fgSecondary',
      lineHeight: 20,
    },
    grabber: {
      width: 38,
      height: 4.5,
      borderRadius: '$radius.pill',
      backgroundColor: '$color.fgMuted',
      opacity: 0.4,
    },
  },
};

export const allRecipes: ComponentRecipe[] = [buttonRecipe, switchRecipe, dialogRecipe];
