import * as FileSystem from 'expo-file-system/legacy';
import { loadSharingModule } from './nativeModuleGuard';

export async function shareLocalFile(filePath: string, mimeType?: string): Promise<void> {
  const Sharing = await loadSharingModule();
  const available = await Sharing.isAvailableAsync();
  if (!available) {
    throw new Error('Paylaşım bu cihazda desteklenmiyor');
  }
  await Sharing.shareAsync(filePath, { mimeType, UTI: mimeType });
}

export async function deleteLocalFile(filePath: string): Promise<void> {
  await FileSystem.deleteAsync(filePath, { idempotent: true });
}
