import { style } from '@vanilla-extract/css';

import { colors, ornatePortrait, withAlpha } from '@/styles/tokens';

export const portraitColumn = style({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: '1.25rem',
});

export const portrait = style({
  ...ornatePortrait(17),
  background: withAlpha(colors.cardBlackBg, 0.55),
});

export const portraitImg = style({
  objectFit: 'cover',
  objectPosition: 'top',
  borderRadius: 'inherit',
});
