import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppLogo } from './AppLogo';
import { useAuth } from '../hooks/useAuth';
import { APP_NAME, COLORS } from '../../shared/constants';

export function PremiumLoginScreen() {
  const router = useRouter();
  const { loginWithPassword } = useAuth();
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async () => {
    if (password.length === 0) return;
    setLoading(true);
    try {
      const session = await loginWithPassword(password);
      if (session.role === 'admin') {
        router.replace('/(admin)/(tabs)/dashboard');
      } else {
        router.replace('/(user)/onboarding');
      }
    } catch {
      Alert.alert('Giriş Başarısız', 'Geçersiz şifre. Lütfen tekrar deneyin.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.inner}
      >
        <View style={styles.hero}>
          <View style={styles.logoGlow}>
            <AppLogo size={112} />
          </View>
          <Text style={styles.brand}>{APP_NAME}</Text>
          <View style={styles.premiumBadge}>
            <Ionicons name="diamond-outline" size={12} color="#C9A227" />
            <Text style={styles.premiumText}>PREMIUM</Text>
          </View>
          <Text style={styles.subtitle}>Güvenli giriş ile devam edin</Text>
        </View>

        <View style={styles.form}>
          <Text style={styles.inputLabel}>Şifre</Text>
          <View style={styles.inputWrap}>
            <Ionicons name="lock-closed-outline" size={20} color={COLORS.dark.textSecondary} style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              value={password}
              onChangeText={setPassword}
              placeholder="Şifrenizi girin"
              placeholderTextColor="#636366"
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              autoCorrect={false}
              onSubmitEditing={handleLogin}
              returnKeyType="go"
            />
            <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeBtn}>
              <Ionicons
                name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                size={20}
                color={COLORS.dark.textSecondary}
              />
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={[styles.signInBtn, (loading || password.length === 0) && styles.signInBtnDisabled]}
            onPress={handleLogin}
            disabled={loading || password.length === 0}
            activeOpacity={0.85}
          >
            <Text style={styles.signInText}>{loading ? 'Giriş yapılıyor...' : 'Giriş Yap'}</Text>
            {!loading && <Ionicons name="arrow-forward" size={20} color="#000" />}
          </TouchableOpacity>
        </View>

        <Text style={styles.footer}>Admin ve kullanıcı farklı şifrelerle giriş yapar</Text>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  inner: {
    flex: 1,
    paddingHorizontal: 28,
    justifyContent: 'center',
  },
  hero: {
    alignItems: 'center',
    marginBottom: 48,
  },
  logoGlow: {
    padding: 16,
    borderRadius: 32,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    marginBottom: 20,
  },
  brand: {
    fontSize: 32,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: -0.8,
  },
  premiumBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 10,
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 20,
    backgroundColor: 'rgba(201,162,39,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(201,162,39,0.35)',
  },
  premiumText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#C9A227',
    letterSpacing: 2.5,
  },
  subtitle: {
    marginTop: 14,
    fontSize: 15,
    color: '#8E8E93',
  },
  form: {
    width: '100%',
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#8E8E93',
    marginBottom: 8,
    marginLeft: 4,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1C1C1E',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#2C2C2E',
    paddingHorizontal: 14,
    marginBottom: 20,
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    height: 52,
    fontSize: 17,
    color: '#FFFFFF',
  },
  eyeBtn: {
    padding: 8,
  },
  signInBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    height: 54,
  },
  signInBtnDisabled: {
    opacity: 0.45,
  },
  signInText: {
    fontSize: 17,
    fontWeight: '600',
    color: '#000000',
  },
  footer: {
    marginTop: 32,
    textAlign: 'center',
    fontSize: 13,
    color: '#48484A',
    lineHeight: 18,
  },
});
