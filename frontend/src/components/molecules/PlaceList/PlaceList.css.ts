import { style } from '@vanilla-extract/css';

import { alphaColors, colors, fonts, goldFocusRing, shadows, transition } from '@/styles/tokens';

export const list = style({
  display: 'flex',
  flexDirection: 'column',
  gap: '1.5rem',
});

export const groups = style({
  margin: 0,
  padding: 0,
  listStyle: 'none',
  display: 'flex',
  flexDirection: 'column',
  gap: '1.25rem',
});

export const group = style({
  display: 'flex',
  flexDirection: 'column',
  gap: '0.6rem',
});

export const groupName = style({
  display: 'flex',
  alignItems: 'center',
  gap: '0.7rem',
  padding: 0,
  border: 'none',
  background: 'none',
  fontFamily: fonts.cinzel,
  fontSize: '1.05rem',
  fontWeight: '700',
  letterSpacing: '0.05em',
  textAlign: 'left',
  color: colors.secondary,
  textDecoration: 'none',
  textShadow: shadows.text,
  cursor: 'pointer',
  transition: transition(['color']),
  ':hover': {
    color: colors.secondaryLight,
  },
  ':focus-visible': goldFocusRing,
  selectors: {
    '&::before': {
      content: '""',
      flexShrink: 0,
      width: '0.45rem',
      height: '0.45rem',
      border: `1px solid ${colors.secondary}`,
      transform: 'rotate(45deg)',
      transition: transition(['background', 'box-shadow']),
    },
    '&[aria-pressed="true"]': {
      color: colors.secondaryLight,
    },
    '&[aria-pressed="true"]::before': {
      background: colors.secondary,
      boxShadow: `0 0 8px ${alphaColors.secondaryGlow}`,
    },
  },
});

export const places = style({
  margin: 0,
  padding: '0 0 0 0.55rem',
  listStyle: 'none',
  display: 'flex',
  flexDirection: 'column',
  gap: '0.4rem',
  borderLeft: `1px solid ${alphaColors.primaryBorderMedium}`,
});

export const place = style({
  display: 'flex',
  alignItems: 'center',
  gap: '0.5rem',
  paddingLeft: '0.75rem',
  fontFamily: fonts.poppins,
  fontSize: '0.9rem',
});

export const placeIcon = style({
  fontSize: '1rem',
  color: alphaColors.primaryBorderStrong,
});
