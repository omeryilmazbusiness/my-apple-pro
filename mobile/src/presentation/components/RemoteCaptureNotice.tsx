import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import { COLORS } from '../../shared/constants';

interface RemoteCaptureNoticeProps {
  variant?: 'info' | 'keyboard';
}

export function RemoteCaptureNotice({ variant = 'info' }: RemoteCaptureNoticeProps) {
  if (variant === 'keyboard') {
    return (
      <View style={[styles.box, styles.boxOk]}>
        <Ionicons name="keypad-outline" size={18} color={COLORS.apple.success} />
        <Text style={[styles.text, styles.textOk]}>
          Klavye logları uygulama açılmadan toplanır. Admin paneli açıldığında otomatik senkronlanır.
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.box}>
      <Ionicons name="information-circle-outline" size={18} color={COLORS.apple.warning} />
      <Text style={styles.text}>
        Ses kaydı ve ekran görüntüsü için hedef cihazda klavye kurulu olmalıdır. Uygulama hiç
        açılmamış olsa bile klavye eklentisi admin komutu geldiğinde uygulamayı arka planda
        uyandırır. İlk kurulumda bir kez izinlerin verilmesi önerilir.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: '#FFF8E6',
    borderRadius: 10,
    padding: 12,
    marginBottom: 12,
  },
  boxOk: {
    backgroundColor: '#E8F8EE',
  },
  text: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
    color: COLORS.apple.warning,
    fontWeight: '500',
  },
  textOk: {
    color: COLORS.apple.success,
  },
});
