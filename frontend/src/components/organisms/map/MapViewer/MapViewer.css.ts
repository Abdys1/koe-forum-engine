import { keyframes, style } from '@vanilla-extract/css';

import { layout, media } from '@/styles/tokens';

const fadeIn = keyframes({
  from: { opacity: 0 },
  to: { opacity: 1 },
});

export const overlay = style({
  position: 'fixed',
  top: layout.headerTotalHeight,
  left: layout.sidebarCollapsedWidth,
  right: 0,
  bottom: 0,
  zIndex: 20,
  outline: 'none',
  '@media': {
    [media.motionOk]: {
      animation: `${fadeIn} 0.2s ease-out`,
    },
  },
});
