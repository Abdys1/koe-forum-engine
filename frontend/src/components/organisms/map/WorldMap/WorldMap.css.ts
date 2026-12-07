import { style } from '@vanilla-extract/css';

import { floatingIconButton } from '@/styles/shared.css';
import { colors, gradients, media, withAlpha } from '@/styles/tokens';

const PANEL_WIDTH = '20rem';

export const worldMap = style({
  display: 'grid',
  gridTemplateColumns: `minmax(0, 1fr) ${PANEL_WIDTH}`,
  width: '100%',
  height: '100%',
  background: colors.pageDarkBg,
  '@media': {
    [media.mobile]: {
      gridTemplateColumns: '1fr',
      gridTemplateRows: 'minmax(0, 1fr) auto',
    },
  },
});

export const mapArea = style({
  position: 'relative',
  minHeight: 0,
  overflow: 'hidden',
});

export const closeBtn = style([floatingIconButton, {
  position: 'absolute',
  top: '1rem',
  right: '1rem',
}]);

export const worldMapBtn = style({
  alignSelf: 'stretch',
});

export const panel = style({
  position: 'relative',
  minHeight: 0,
  overflowY: 'auto',
  overscrollBehavior: 'contain',
  padding: '1.75rem 1.5rem',
  background: colors.cardBlackBg,
  boxShadow: `-4px 0 24px -12px ${withAlpha(colors.blackBg, 0.8)}`,
  selectors: {
    '&::before': {
      content: '""',
      position: 'absolute',
      top: 0,
      left: 0,
      width: '1px',
      height: '100%',
      background: gradients.primaryFadeDown,
      pointerEvents: 'none',
    },
  },
  '@media': {
    [media.mobile]: {
      maxHeight: '40vh',
    },
  },
});
