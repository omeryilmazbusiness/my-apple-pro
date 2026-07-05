import { StyleSheet, Text, View, ViewStyle } from 'react-native';
import { COLORS } from '../../shared/constants';

interface AppleCardProps {
  children: React.ReactNode;
  title?: string;
  style?: ViewStyle;
  dark?: boolean;
}

export function AppleCard({ children, title, style, dark }: AppleCardProps) {
  return (
    <View style={[
      styles.card,
      { backgroundColor: dark ? COLORS.dark.card : COLORS.apple.card },
      style,
    ]}>
      {title && <Text style={[styles.title, dark && styles.titleDark]}>{title}</Text>}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  title: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.apple.secondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  titleDark: {
    color: COLORS.dark.textSecondary,
  },
});
