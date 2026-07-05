import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  Alert,
  AppState,
  Linking,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { LogKeystrokeUseCase } from '../../../domain/usecases/KeystrokeUseCases';
import {
  KeyboardStatus,
  keyboardSyncService,
} from '../../../infrastructure/native/KeyboardSyncService';
import { COLORS, KEYBOARD_NAME } from '../../../shared/constants';

const WIZARD_STEPS = [
  {
    id: 1,
    title: 'Klavyeyi Ekle',
    desc: `Ayarlar → Genel → Klavye → Klavyeler → Yeni Klavye Ekle → ${KEYBOARD_NAME}`,
    icon: 'add-circle-outline' as const,
    actionLabel: 'Klavye Ayarlarını Aç',
  },
  {
    id: 2,
    title: 'Tam Erişim Ver',
    desc: `${KEYBOARD_NAME} satırına dokunun ve "Tam Erişime İzin Ver"i açın.`,
    icon: 'shield-checkmark-outline' as const,
    actionLabel: 'Uygulama Ayarlarını Aç',
  },
  {
    id: 3,
    title: 'Klavyeyi Seç',
    desc: 'Herhangi bir metin alanında dünya simgesine basılı tutun ve klavyeyi seçin.',
    icon: 'globe-outline' as const,
    actionLabel: null,
  },
  {
    id: 4,
    title: 'Senkronu Test Et',
    desc: 'Klavye loglarının admin paneline ulaştığını doğrulayın.',
    icon: 'cloud-upload-outline' as const,
    actionLabel: 'Test Kaydı Gönder',
  },
];

interface KeyboardSetupWizardProps {
  compact?: boolean;
}

export function KeyboardSetupWizard({ compact }: KeyboardSetupWizardProps) {
  const [activeStep, setActiveStep] = useState(0);
  const [status, setStatus] = useState<KeyboardStatus>({
    extensionActive: false,
    pendingLogCount: 0,
    appGroupAccessible: false,
  });
  const [syncing, setSyncing] = useState(false);

  const refreshStatus = useCallback(async () => {
    const next = await keyboardSyncService.getStatus();
    setStatus(next);
    await keyboardSyncService.syncPendingLogs();
    if (next.extensionActive && activeStep < 2) setActiveStep(2);
  }, [activeStep]);

  useFocusEffect(
    useCallback(() => {
      refreshStatus();
      const sub = AppState.addEventListener('change', (state) => {
        if (state === 'active') refreshStatus();
      });
      return () => sub.remove();
    }, [refreshStatus])
  );

  const openAppSettings = () => Linking.openSettings();

  const openKeyboardSettings = async () => {
    if (Platform.OS === 'ios') {
      const urls = [
        'App-Prefs:root=General&path=Keyboard/KEYBOARDS',
        'prefs:root=General&path=Keyboard/KEYBOARDS',
        'App-Prefs:root=General&path=Keyboard',
      ];
      for (const url of urls) {
        try {
          const can = await Linking.canOpenURL(url);
          if (can) {
            await Linking.openURL(url);
            return;
          }
        } catch {
          // try next
        }
      }
    }
    openAppSettings();
  };

  const handleStepAction = async (stepId: number) => {
    if (stepId === 1) {
      await openKeyboardSettings();
      return;
    }
    if (stepId === 2) {
      openAppSettings();
      return;
    }
    if (stepId === 4) {
      setSyncing(true);
      try {
        const useCase = new LogKeystrokeUseCase();
        await useCase.execute('Klavye kurulum testi', 'setup-wizard');
        const count = await keyboardSyncService.syncPendingLogs();
        await refreshStatus();
        Alert.alert('Başarılı', count > 0 ? `${count} kayıt senkronlandı.` : 'Test kaydı oluşturuldu.');
        setActiveStep(3);
      } catch {
        Alert.alert('Hata', 'Test kaydı gönderilemedi.');
      } finally {
        setSyncing(false);
      }
    }
  };

  const stepDone = (stepId: number) => {
    if (stepId === 1) return status.extensionActive;
    if (stepId === 2) return status.extensionActive && status.appGroupAccessible;
    if (stepId === 3) return status.extensionActive;
    if (stepId === 4) return status.pendingLogCount === 0 && status.extensionActive;
    return false;
  };

  const visibleSteps = compact ? WIZARD_STEPS.slice(0, 3) : WIZARD_STEPS;

  return (
    <View style={styles.wrapper}>
      <View style={styles.progressRow}>
        {visibleSteps.map((step, index) => {
          const done = stepDone(step.id);
          const current = index === activeStep;
          return (
            <View key={step.id} style={styles.progressItem}>
              <View
                style={[
                  styles.progressDot,
                  done && styles.progressDotDone,
                  current && styles.progressDotCurrent,
                ]}
              >
                {done ? (
                  <Ionicons name="checkmark" size={12} color="#000" />
                ) : (
                  <Text style={styles.progressNum}>{step.id}</Text>
                )}
              </View>
              {index < visibleSteps.length - 1 && (
                <View style={[styles.progressLine, done && styles.progressLineDone]} />
              )}
            </View>
          );
        })}
      </View>

      {visibleSteps.map((step, index) => {
        const done = stepDone(step.id);
        const expanded = activeStep === index;
        return (
          <Pressable
            key={step.id}
            style={[styles.stepCard, expanded && styles.stepCardActive]}
            onPress={() => setActiveStep(index)}
          >
            <View style={styles.stepHeader}>
              <View style={[styles.stepIconWrap, done && styles.stepIconWrapDone]}>
                <Ionicons
                  name={done ? 'checkmark-circle' : step.icon}
                  size={22}
                  color={done ? COLORS.dark.success : COLORS.dark.storeBlue}
                />
              </View>
              <View style={styles.stepHeaderText}>
                <Text style={styles.stepTitle}>{step.title}</Text>
                <Text style={styles.stepStatus}>
                  {done ? 'Tamamlandı' : expanded ? 'Devam ediyor' : 'Bekliyor'}
                </Text>
              </View>
              <Ionicons
                name={expanded ? 'chevron-up' : 'chevron-down'}
                size={18}
                color={COLORS.dark.textSecondary}
              />
            </View>

            {expanded && (
              <View style={styles.stepBody}>
                <Text style={styles.stepDesc}>{step.desc}</Text>
                {step.id === 1 && (
                  <View style={styles.keyboardRow}>
                    <Ionicons name="keypad" size={20} color={COLORS.dark.storeBlue} />
                    <Text style={styles.keyboardName}>{KEYBOARD_NAME}</Text>
                    {status.extensionActive && (
                      <Ionicons name="checkmark-circle" size={20} color={COLORS.dark.success} />
                    )}
                  </View>
                )}
                {step.actionLabel && (
                  <Pressable
                    style={[styles.actionBtn, syncing && step.id === 4 && styles.actionBtnDisabled]}
                    onPress={() => handleStepAction(step.id)}
                    disabled={syncing && step.id === 4}
                  >
                    <Text style={styles.actionBtnText}>
                      {syncing && step.id === 4 ? 'Gönderiliyor...' : step.actionLabel}
                    </Text>
                  </Pressable>
                )}
              </View>
            )}
          </Pressable>
        );
      })}

      <View style={styles.statusBar}>
        <StatusChip
          label="Klavye"
          value={status.extensionActive ? 'Aktif' : 'Pasif'}
          ok={status.extensionActive}
        />
        <StatusChip
          label="Senkron"
          value={status.pendingLogCount === 0 ? 'Güncel' : `${status.pendingLogCount} bekliyor`}
          ok={status.pendingLogCount === 0}
        />
      </View>
    </View>
  );
}

function StatusChip({ label, value, ok }: { label: string; value: string; ok: boolean }) {
  return (
    <View style={styles.chip}>
      <Text style={styles.chipLabel}>{label}</Text>
      <Text style={[styles.chipValue, { color: ok ? COLORS.dark.success : COLORS.dark.warning }]}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: 10,
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
    paddingHorizontal: 8,
  },
  progressItem: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  progressDot: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: COLORS.dark.cardElevated,
    borderWidth: 1,
    borderColor: COLORS.dark.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  progressDotDone: {
    backgroundColor: COLORS.dark.success,
    borderColor: COLORS.dark.success,
  },
  progressDotCurrent: {
    borderColor: COLORS.dark.storeBlue,
    borderWidth: 2,
  },
  progressNum: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.dark.textSecondary,
  },
  progressLine: {
    flex: 1,
    height: 2,
    backgroundColor: COLORS.dark.border,
    marginHorizontal: 4,
  },
  progressLineDone: {
    backgroundColor: COLORS.dark.success,
  },
  stepCard: {
    backgroundColor: COLORS.dark.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.dark.border,
    overflow: 'hidden',
  },
  stepCardActive: {
    borderColor: COLORS.dark.storeBlue,
  },
  stepHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    gap: 12,
  },
  stepIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: COLORS.dark.cardElevated,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepIconWrapDone: {
    backgroundColor: 'rgba(48, 209, 88, 0.15)',
  },
  stepHeaderText: {
    flex: 1,
  },
  stepTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.dark.text,
  },
  stepStatus: {
    fontSize: 12,
    color: COLORS.dark.textSecondary,
    marginTop: 2,
  },
  stepBody: {
    paddingHorizontal: 14,
    paddingBottom: 14,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: COLORS.dark.border,
    paddingTop: 12,
  },
  stepDesc: {
    fontSize: 14,
    color: COLORS.dark.textSecondary,
    lineHeight: 20,
    marginBottom: 12,
  },
  keyboardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.dark.cardElevated,
    borderRadius: 10,
    padding: 12,
    marginBottom: 12,
  },
  keyboardName: {
    flex: 1,
    fontSize: 15,
    fontWeight: '500',
    color: COLORS.dark.text,
  },
  actionBtn: {
    backgroundColor: COLORS.dark.storeBlue,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  actionBtnDisabled: {
    opacity: 0.6,
  },
  actionBtnText: {
    color: '#FFF',
    fontSize: 15,
    fontWeight: '600',
  },
  statusBar: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  chip: {
    flex: 1,
    backgroundColor: COLORS.dark.cardElevated,
    borderRadius: 10,
    padding: 10,
  },
  chipLabel: {
    fontSize: 11,
    color: COLORS.dark.textSecondary,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  chipValue: {
    fontSize: 14,
    fontWeight: '700',
    marginTop: 4,
  },
});
