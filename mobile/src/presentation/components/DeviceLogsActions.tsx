import { Ionicons } from '@expo/vector-icons';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { DeleteDeviceLogsUseCase } from '../../domain/usecases/KeystrokeUseCases';
import { COLORS } from '../../shared/constants';
import { DayLogGroup, KeystrokeLog } from '../../shared/types';
import { exportLogsToExcelCsv, flattenDayLogs } from '../../shared/utils/exportLogs';
import { shareLocalFile } from '../../shared/utils/fileShare';
import { AppleButton } from './AppleButton';

interface DeviceLogsActionsProps {
  deviceId: string;
  logs: DayLogGroup[];
  onDeleted: () => void;
}

export function DeviceLogsActions({ deviceId, logs, onDeleted }: DeviceLogsActionsProps) {
  const total = logs.reduce((sum, d) => sum + d.totalCount, 0);

  const handleExport = async () => {
    if (total === 0) {
      Alert.alert('Boş', 'Dışa aktarılacak log yok.');
      return;
    }
    try {
      const flat: KeystrokeLog[] = flattenDayLogs(logs);
      const path = await exportLogsToExcelCsv(deviceId, flat);
      await shareLocalFile(path, 'text/csv');
    } catch (e) {
      Alert.alert('Hata', e instanceof Error ? e.message : 'Excel dışa aktarılamadı');
    }
  };

  const handleDeleteAll = () => {
    if (total === 0) {
      Alert.alert('Boş', 'Silinecek log yok.');
      return;
    }
    Alert.alert(
      'Tüm Logları Sil',
      `${total} klavye mesajı kalıcı olarak silinecek. Emin misiniz?`,
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Toplu Sil',
          style: 'destructive',
          onPress: async () => {
            const useCase = new DeleteDeviceLogsUseCase();
            const deleted = await useCase.execute(deviceId);
            Alert.alert('Silindi', `${deleted} kayıt silindi.`);
            onDeleted();
          },
        },
      ]
    );
  };

  return (
    <View style={styles.row}>
      <AppleButton
        title="Excel İndir"
        onPress={handleExport}
        variant="secondary"
        disabled={total === 0}
        style={styles.btn}
      />
      <View style={styles.dangerWrap}>
        <AppleButton
          title="Toplu Sil"
          onPress={handleDeleteAll}
          variant="danger"
          disabled={total === 0}
          style={styles.btn}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
  },
  btn: {
    flex: 1,
    marginTop: 0,
  },
  dangerWrap: {
    flex: 1,
  },
});
