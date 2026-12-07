import { style, styleVariants } from '@vanilla-extract/css';

import { alphaColors, backdropBlur, colors, fonts, goldFocusRing, shadows, transition } from '@/styles/tokens';

const DIAMOND_POINTER = '1rem';

export const marker = style({
  position: 'absolute',
  top: 0,
  left: 0,
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: '0.45rem',
  padding: 0,
  border: 'none',
  background: 'none',
  color: colors.secondary,
  textDecoration: 'none',
  whiteSpace: 'nowrap',
  cursor: 'pointer',
  ':focus-visible': goldFocusRing,
});

export const sizes = styleVariants({
  large: { transform: `translate(-50%, calc(${DIAMOND_POINTER} / -2))` },
  small: {
    flexDirection: 'column-reverse',
    transform: `translate(-50%, calc(-100% + ${DIAMOND_POINTER} / 2))`,
  },
});

export const diamondPointer = style({
  flexShrink: 0,
  width: DIAMOND_POINTER,
  height: DIAMOND_POINTER,
  background: colors.secondary,
  border: `2px solid ${colors.cardBlackBg}`,
  boxShadow: `0 0 0 1px ${alphaColors.secondaryBorder}, 0 0 12px ${alphaColors.secondaryGlow}`,
  transform: 'rotate(45deg)',
  transition: transition(['background', 'transform', 'box-shadow'], '0.2s'),
  selectors: {
    [`${marker}:hover &, ${marker}:focus-visible &`]: {
      background: colors.secondaryLight,
      transform: 'rotate(45deg) scale(1.2)',
      boxShadow: `0 0 0 1px ${colors.secondary}, 0 0 18px ${alphaColors.secondaryGlow}`,
    },
  },
});

export const label = style({
  padding: '0.15rem 0.6rem',
  border: `1px solid ${alphaColors.secondaryBorder}`,
  borderRadius: '0.35rem',
  background: alphaColors.cardBlackVeil,
  ...backdropBlur('4px'),
  fontFamily: fonts.poppins,
  fontWeight: '700',
  letterSpacing: '0.02em',
  textShadow: shadows.text,
  transition: transition(['color', 'border-color'], '0.2s'),
  selectors: {
    [`${marker}:hover &, ${marker}:focus-visible &`]: {
      color: colors.secondaryLight,
      borderColor: colors.secondary,
    },
  },
});

export const labelSizes = styleVariants({
  large: { fontSize: '1rem' },
  small: { fontSize: '0.8rem' },
});
