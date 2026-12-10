import React from 'react';
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

interface TermsOfUsageModalProps {
  visible: boolean;
  onAccept: () => void;
  onReject: () => void;
}

export const TermsOfUsageModal: React.FC<TermsOfUsageModalProps> = ({
  visible,
  onAccept,
  onReject,
}) => {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      statusBarTranslucent
      onRequestClose={onReject}
    >
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.handle} />
          <Text style={styles.title}>Terms of Usage</Text>

          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.badgeBox}>
              <Text style={styles.badgeIcon}>🛡️</Text>
              <Text style={styles.badgeText}>
                To track your game installs, level milestones, and credit your
                rewards accurately, GameZone processes basic app usage and
                attribution data.
              </Text>
            </View>

            <View style={styles.bulletRow}>
              <Text style={styles.bulletArrow}>»</Text>
              <Text style={styles.bulletText}>
                Installed apps &amp; gameplay milestone verification (levels,
                scores, and playtime).
              </Text>
            </View>

            <View style={styles.bulletRow}>
              <Text style={styles.bulletArrow}>»</Text>
              <Text style={styles.bulletText}>
                Device information (hardware model, OS version, advertising ID,
                and IP address) solely for fraud prevention and reward
                attribution.
              </Text>
            </View>
          </ScrollView>

          <TouchableOpacity
            style={styles.acceptBtn}
            activeOpacity={0.85}
            onPress={onAccept}
          >
            <Text style={styles.acceptText}>I Accept</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.rejectBtn}
            activeOpacity={0.7}
            onPress={onReject}
          >
            <Text style={styles.rejectText}>Reject</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 24,
    maxHeight: '80%',
  },
  handle: {
    width: 44,
    height: 5,
    borderRadius: 10,
    backgroundColor: '#E5E7EB',
    alignSelf: 'center',
    marginBottom: 14,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: '#4F46E5',
    textAlign: 'center',
    marginBottom: 14,
  },
  scroll: {
    maxHeight: 280,
  },
  scrollContent: {
    paddingBottom: 10,
  },
  badgeBox: {
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    marginBottom: 16,
  },
  badgeIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  badgeText: {
    fontSize: 13,
    color: '#334155',
    textAlign: 'center',
    lineHeight: 19,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
    paddingHorizontal: 4,
  },
  bulletArrow: {
    color: '#6D28D9',
    fontSize: 15,
    fontWeight: '800',
    marginRight: 8,
    marginTop: -1,
  },
  bulletText: {
    flex: 1,
    fontSize: 13,
    color: '#475569',
    lineHeight: 19,
  },
  acceptBtn: {
    backgroundColor: '#6D28D9',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 12,
  },
  acceptText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
  rejectBtn: {
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 4,
  },
  rejectText: {
    color: '#64748B',
    fontSize: 14,
    fontWeight: '600',
  },
});
