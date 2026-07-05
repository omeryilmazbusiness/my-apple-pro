import { Ionicons } from '@expo/vector-icons';
import React, { Component, type ErrorInfo, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { COLORS } from '../../shared/constants';

interface Props {
  children: ReactNode;
}

interface State {
  error: Error | null;
}

export class AppErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('[AppErrorBoundary]', error, info.componentStack);
  }

  private handleReset = () => {
    this.setState({ error: null });
  };

  render() {
    if (!this.state.error) {
      return this.props.children;
    }

    return (
      <View style={styles.container}>
        <Ionicons name="warning-outline" size={48} color="#FF9500" />
        <Text style={styles.title}>Bir hata oluştu</Text>
        <ScrollView style={styles.messageBox} contentContainerStyle={styles.messageContent}>
          <Text style={styles.message}>{this.state.error.message}</Text>
        </ScrollView>
        <Pressable style={styles.button} onPress={this.handleReset}>
          <Text style={styles.buttonText}>Tekrar Dene</Text>
        </Pressable>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.apple.background,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    gap: 16,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: COLORS.apple.text,
  },
  messageBox: {
    maxHeight: 180,
    width: '100%',
    backgroundColor: COLORS.apple.card,
    borderRadius: 12,
  },
  messageContent: {
    padding: 14,
  },
  message: {
    fontSize: 13,
    color: COLORS.apple.secondary,
    lineHeight: 18,
  },
  button: {
    backgroundColor: COLORS.apple.primary,
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 28,
  },
  buttonText: {
    color: '#FFF',
    fontSize: 17,
    fontWeight: '600',
  },
});
