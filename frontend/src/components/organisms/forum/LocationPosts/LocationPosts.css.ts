import { style } from '@vanilla-extract/css';

import { colors, fonts, layout } from '@/styles/tokens';

export const container = style({
  width: '100%',
  maxWidth: '96rem',
  margin: '0 auto',
  padding: '2rem 3rem',
  display: 'flex',
  flexDirection: 'column',
  gap: '2rem',
});

export const list = style({
  display: 'flex',
  flexDirection: 'column',
  gap: '1.5rem',
});

export const posts = style({
  display: 'flex',
  flexDirection: 'column',
  gap: '1.5rem',
  scrollMarginTop: `calc(${layout.headerTotalHeight} + 3rem)`,
});

export const empty = style({
  padding: '3rem 0',
  textAlign: 'center',
  fontFamily: fonts.roboto,
  fontSize: '1.25rem',
  lineHeight: '1.7',
  color: colors.white,
});
