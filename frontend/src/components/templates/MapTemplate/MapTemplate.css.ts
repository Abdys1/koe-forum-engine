import { style } from '@vanilla-extract/css';

import { layout } from '@/styles/tokens';

export const page = style({
  height: `calc(100vh - ${layout.headerTotalHeight})`,
});
