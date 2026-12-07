import { style } from '@vanilla-extract/css';

import { floatingIconButton } from '@/styles/shared.css';
import { colors, withAlpha } from '@/styles/tokens';

export const zoomable = style({
  position: 'relative',
  width: '100%',
  height: '100%',
  overflow: 'hidden',
  background: `radial-gradient(ellipse at center, ${withAlpha(colors.mainMedium, 0.12)} 0%, ${colors.pageDarkBg} 70%)`,
});

export const viewport = style({
  position: 'absolute',
  inset: 0,
  overflow: 'hidden',
  touchAction: 'none',
  userSelect: 'none',
  cursor: 'grab',
  ':active': {
    cursor: 'grabbing',
  },
});

export const stage = style({
  position: 'absolute',
  top: 0,
  left: 0,
  transformOrigin: '0 0',
  willChange: 'transform',
});

export const image = style({
  display: 'block',
  width: '100%',
  height: '100%',
  pointerEvents: 'none',
});

export const anchor = style({
  position: 'absolute',
  width: 0,
  height: 0,
  transformOrigin: '0 0',
});

export const controls = style({
  position: 'absolute',
  right: '1rem',
  bottom: '1rem',
  display: 'flex',
  flexDirection: 'column',
  gap: '0.5rem',
});

export const control = style([floatingIconButton]);
