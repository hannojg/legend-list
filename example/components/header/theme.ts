import { UnistylesRegistry } from 'react-native-unistyles';
import { defaultTheme } from './default';

export const setupTheme = () => {
  UnistylesRegistry.addThemes({
    default: defaultTheme,
  }).addConfig({
    initialTheme: 'default',
  });
};

type AppThemes = {
  default: typeof defaultTheme;
};

declare module 'react-native-unistyles' {
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  export interface UnistylesThemes extends AppThemes {}
}
