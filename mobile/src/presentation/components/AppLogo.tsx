import { Image, ImageStyle, StyleProp } from 'react-native';

const logo = require('../../../assets/logo.png');

interface AppLogoProps {
  size?: number;
  style?: StyleProp<ImageStyle>;
}

export function AppLogo({ size = 80, style }: AppLogoProps) {
  return (
    <Image
      source={logo}
      style={[{ width: size, height: size, borderRadius: size * 0.22 }, style]}
      resizeMode="contain"
    />
  );
}
