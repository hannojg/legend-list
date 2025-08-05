import { useNavigation } from '@react-navigation/native';
import { TouchableOpacity, View, Text } from 'react-native';
import { ArrowLeftIcon } from 'react-native-heroicons/outline';
import Animated, {
  interpolate,
  useAnimatedStyle,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStyles } from 'react-native-unistyles';
import { stylesheet } from './styles';
import { HeaderProps } from './types';

export const Header = ({
  withBackButton = true,
  backButtonColor,
  onPressBackButton,
  paddingHorizontal,
  actions,
  title,
  titleColor,
  marginBottom,
  fadeBottom,
  titleFadeProgress,
  titleVariant = 'heading3',
  titleAnimation,
}: HeaderProps) => {
  const { top } = useSafeAreaInsets();
  const { styles, theme } = useStyles(stylesheet);
  const navigation = useNavigation();

  const shouldHoldLeftSpace = !(withBackButton || title);

  const animatedStylesTitle = useAnimatedStyle(() => {
    if (!titleFadeProgress) {
      return { opacity: 1 };
    }

    const opacity = interpolate(titleFadeProgress.value, [0, 1], [0, 1]);

    return { opacity };
  });

  const extraTop = withBackButton ? 0 : theme.spacings.sm;

  return (
    <View
      style={[
        styles.container(top, paddingHorizontal, marginBottom, fadeBottom),
        { marginTop: top + extraTop },
        actions && { justifyContent: 'space-between' },
      ]}>
      {shouldHoldLeftSpace ? <View /> : null}
      {withBackButton ? (
        <View style={{ marginRight: theme.spacings.lg }}>
          <TouchableOpacity
            onPress={onPressBackButton ?? navigation.goBack}
            hitSlop={theme.spacings.lg}>
            <ArrowLeftIcon
              color={backButtonColor ?? theme.colors.white}
              width={22}
              height={20}
              strokeWidth={3}
              style={styles.arrow}
            />
          </TouchableOpacity>
        </View>
      ) : null}
      {title ? (
        <Animated.View
          entering={titleAnimation?.entering.duration(titleAnimation?.duration)}
          exiting={titleAnimation?.exiting.duration(titleAnimation?.duration)}
          style={animatedStylesTitle}>
          <Text
            variant={titleVariant}
            color={titleColor}
            numberOfLines={1}
            ellipsizeMode="tail">
            {title}
          </Text>
        </Animated.View>
      ) : null}
      {actions ? (
        <View style={styles.actions}>
          {actions.map((action, index) => (
            <TouchableOpacity
              onPress={action.onPress}
              hitSlop={theme.spacings.sm}
              key={String(index)}>
              {action.icon}
            </TouchableOpacity>
          ))}
        </View>
      ) : null}
    </View>
  );
};
