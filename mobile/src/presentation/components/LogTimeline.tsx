import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import { COLORS } from '../../shared/constants';
import { DayLogGroup } from '../../shared/types';

interface LogTimelineProps {
  groups: DayLogGroup[];
  dark?: boolean;
}

export function LogTimeline({ groups, dark }: LogTimelineProps) {
  if (groups.length === 0) {
    return (
      <View style={styles.empty}>
        <Ionicons name="chatbubbles-outline" size={48} color={COLORS.apple.secondary} />
        <Text style={[styles.emptyText, dark && styles.emptyTextDark]}>
          Henüz klavye mesajı yok
        </Text>
        <Text style={styles.emptyHint}>
          Klavyede yazıp Enter'a basınca mesaj kaydedilir
        </Text>
      </View>
    );
  }

  return (
    <View>
      {groups.map((day) => (
        <View key={day.date} style={styles.dayGroup}>
          <View style={styles.dayHeader}>
            <Ionicons name="calendar-outline" size={16} color={COLORS.apple.primary} />
            <Text style={[styles.dayTitle, dark && styles.dayTitleDark]}>
              {formatDate(day.date)}
            </Text>
            <View style={styles.countBadge}>
              <Text style={styles.countBadgeText}>{day.totalCount}</Text>
            </View>
          </View>

          {day.hours.map((hourGroup) => (
            <View key={`${day.date}-${hourGroup.hour}`} style={styles.hourGroup}>
              <Text style={[styles.hourLabel, dark && styles.hourLabelDark]}>
                {String(hourGroup.hour).padStart(2, '0')}:00
              </Text>
              {hourGroup.logs.map((log) => (
                <View key={log.id} style={[styles.messageBubble, dark && styles.messageBubbleDark]}>
                  <Text style={[styles.messageText, dark && styles.messageTextDark]}>
                    {log.content}
                  </Text>
                  <Text style={styles.messageTime}>
                    {new Date(log.loggedAt).toLocaleTimeString('tr-TR', {
                      hour: '2-digit',
                      minute: '2-digit',
                      second: '2-digit',
                    })}
                  </Text>
                </View>
              ))}
            </View>
          ))}
        </View>
      ))}
    </View>
  );
}

function formatDate(dateStr: string): string {
  const date = new Date(dateStr + 'T00:00:00');
  return date.toLocaleDateString('tr-TR', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

const styles = StyleSheet.create({
  empty: {
    alignItems: 'center',
    paddingVertical: 40,
    paddingHorizontal: 20,
  },
  emptyText: {
    marginTop: 12,
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.apple.text,
  },
  emptyHint: {
    marginTop: 8,
    fontSize: 13,
    color: COLORS.apple.secondary,
    textAlign: 'center',
    lineHeight: 18,
  },
  emptyTextDark: {
    color: COLORS.dark.textSecondary,
  },
  dayGroup: {
    marginBottom: 20,
  },
  dayHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
    paddingBottom: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: COLORS.apple.separator,
  },
  dayTitle: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.apple.text,
  },
  dayTitleDark: {
    color: COLORS.dark.text,
  },
  countBadge: {
    backgroundColor: COLORS.apple.primary,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  countBadgeText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '700',
  },
  hourGroup: {
    marginLeft: 4,
    marginBottom: 8,
  },
  hourLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.apple.secondary,
    marginBottom: 6,
    marginLeft: 4,
  },
  hourLabelDark: {
    color: COLORS.dark.textSecondary,
  },
  messageBubble: {
    backgroundColor: COLORS.apple.card,
    borderRadius: 14,
    borderTopLeftRadius: 4,
    padding: 12,
    marginBottom: 8,
    marginLeft: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  messageBubbleDark: {
    backgroundColor: COLORS.dark.input,
  },
  messageText: {
    fontSize: 16,
    lineHeight: 22,
    color: COLORS.apple.text,
  },
  messageTextDark: {
    color: COLORS.dark.text,
  },
  messageTime: {
    fontSize: 11,
    color: COLORS.apple.secondary,
    marginTop: 6,
    textAlign: 'right',
  },
});
