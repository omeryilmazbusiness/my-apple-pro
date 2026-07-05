import { StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';
import { COLORS } from '../../shared/constants';

interface AppleInputProps extends TextInputProps {
  label?: string;
  dark?: boolean;
}

export function AppleInput({ label, dark, style, ...props }: AppleInputProps) {
  return (
    <View style={styles.container}>
      {label && (
        <Text style={[styles.label, dark && styles.labelDark]}>{label}</Text>
      )}
      <TextInput
        style={[
          styles.input,
          dark && styles.inputDark,
          style,
        ]}
        placeholderTextColor={dark ? COLORS.dark.textSecondary : COLORS.apple.secondary}
        {...props}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  label: {
    fontSize: 13,
    color: COLORS.apple.secondary,
    marginBottom: 6,
    fontWeight: '500',
  },
  labelDark: {
    color: COLORS.dark.textSecondary,
  },
  input: {
    backgroundColor: COLORS.apple.background,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 17,
    color: COLORS.apple.text,
  },
  inputDark: {
    backgroundColor: COLORS.dark.input,
    color: COLORS.dark.text,
    borderWidth: 1,
    borderColor: COLORS.dark.border,
  },
});
