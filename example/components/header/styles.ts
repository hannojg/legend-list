import { createStyleSheet } from 'react-native-unistyles';
import { headerMinHeight } from './constants';

export const stylesheet = createStyleSheet((theme) => ({
  container: (
    topInset: number,
    paddingHorizontal?: number,
    marginBottom: number = theme.spacings.md,
    fadeBottom?: boolean,
  ) => ({
    marginTop: topInset,
    marginBottom,
    paddingHorizontal: paddingHorizontal ?? theme.spacings.lg,
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: headerMinHeight,
    position: fadeBottom ? 'absolute' : 'relative',
    left: 0,
    right: 0,
  }),
  gradient: (topInset: number) => ({
    position: 'absolute',
    left: 0,
    right: 0,
    top: topInset + theme.spacings.lg,
    height: headerMinHeight * 1.5,
  }),
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacings.lg,
  },
  arrow: {
    left: theme.spacings.xs,
  },
}));
