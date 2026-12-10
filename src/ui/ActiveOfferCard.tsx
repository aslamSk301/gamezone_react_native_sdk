import React from 'react';
import {
  Image,
  Linking,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { GameZoneActiveOffer } from '../types';
import {
  getActiveProgressFraction,
  getActivityLabel,
  getMilestoneProgressFraction,
  getMilestoneProgressLabel,
} from '../utils/progress';

interface ActiveOfferCardProps {
  activeOffer: GameZoneActiveOffer;
  onPress: (offer: GameZoneActiveOffer) => void;
}

export const ActiveOfferCard: React.FC<ActiveOfferCardProps> = ({
  activeOffer,
  onPress,
}) => {
  const prog = activeOffer.progress;
  const fraction = getActiveProgressFraction(prog);
  const activityLabel = getActivityLabel(prog);
  const next = prog.next_milestone;
  const nextProgress = next ? getMilestoneProgressLabel(next) : null;
  const nextFraction = next ? getMilestoneProgressFraction(next) : 0;

  const handleContinuePlaying = async () => {
    if (activeOffer.package_name) {
      const marketUrl = `market://details?id=${activeOffer.package_name}`;
      const supported = await Linking.canOpenURL(marketUrl);
      if (supported) {
        await Linking.openURL(marketUrl);
        return;
      }
    }
    onPress(activeOffer);
  };

  return (
    <TouchableOpacity
      activeOpacity={0.9}
      onPress={() => onPress(activeOffer)}
      style={styles.card}
    >
      <View style={styles.topRow}>
        <View style={styles.iconBox}>
          {activeOffer.icon_url ? (
            <Image
              source={{ uri: activeOffer.icon_url }}
              style={styles.iconImg}
            />
          ) : (
            <Text style={styles.iconFallback}>🎮</Text>
          )}
        </View>

        <View style={styles.titleCol}>
          <View style={styles.badgesRow}>
            <View style={styles.statusBadge}>
              <Text style={styles.statusText}>⚡ IN PROGRESS</Text>
            </View>
            {activityLabel && (
              <View style={styles.activityBadge}>
                <Text style={styles.activityText}>{activityLabel}</Text>
              </View>
            )}
          </View>
          <Text style={styles.title} numberOfLines={1}>
            {activeOffer.title}
          </Text>
        </View>

        <View style={styles.earnedPill}>
          <Text style={styles.earnedText}>
            🪙 {prog.earned_reward_coins}
          </Text>
        </View>
      </View>

      {/* Milestones Progress */}
      <View style={styles.progressHeader}>
        <Text style={styles.progressCount}>
          Milestones: {prog.completed_milestones} / {prog.total_milestones}
        </Text>
        <Text style={styles.progressPct}>{Math.round(fraction * 100)}% Done</Text>
      </View>
      <View style={styles.mainTrack}>
        <View style={[styles.mainFill, { width: `${fraction * 100}%` }]} />
      </View>

      {/* Next Milestone Box */}
      {next && (
        <View style={styles.nextBox}>
          <View style={styles.nextRow}>
            <Text style={styles.nextArrow}>→</Text>
            <View style={styles.nextTextCol}>
              <Text style={styles.nextTitle} numberOfLines={1}>
                {nextProgress
                  ? `Next: ${next.headline} (${nextProgress})`
                  : `Next: ${next.headline}`}
              </Text>
              {nextFraction > 0 && (
                <View style={styles.subTrack}>
                  <View
                    style={[styles.subFill, { width: `${nextFraction * 100}%` }]}
                  />
                </View>
              )}
            </View>
            <View style={styles.nextCoinPill}>
              <Text style={styles.nextCoinText}>+{next.reward_coins}</Text>
            </View>
          </View>
        </View>
      )}

      {/* Continue Playing CTA */}
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={handleContinuePlaying}
        style={styles.continueBtn}
      >
        <Text style={styles.continueText}>▶ Continue Playing</Text>
      </TouchableOpacity>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginVertical: 8,
    borderRadius: 20,
    borderWidth: 1.2,
    borderColor: '#C7D2FE',
    padding: 16,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconBox: {
    width: 50,
    height: 50,
    borderRadius: 14,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconImg: {
    width: '100%',
    height: '100%',
  },
  iconFallback: {
    fontSize: 24,
  },
  titleCol: {
    flex: 1,
    marginLeft: 12,
    marginRight: 8,
  },
  badgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 4,
  },
  statusBadge: {
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  statusText: {
    color: '#16A34A',
    fontSize: 9,
    fontWeight: '800',
  },
  activityBadge: {
    backgroundColor: '#EEF2FF',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  activityText: {
    color: '#4F46E5',
    fontSize: 9,
    fontWeight: '700',
  },
  title: {
    color: '#111827',
    fontSize: 16,
    fontWeight: '800',
  },
  earnedPill: {
    backgroundColor: '#1E1B4B',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 16,
  },
  earnedText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 14,
  },
  progressCount: {
    color: '#475569',
    fontSize: 12,
    fontWeight: '600',
  },
  progressPct: {
    color: '#4F46E5',
    fontSize: 12,
    fontWeight: '800',
  },
  mainTrack: {
    height: 7,
    backgroundColor: '#E2E8F0',
    borderRadius: 8,
    marginTop: 6,
    overflow: 'hidden',
  },
  mainFill: {
    height: '100%',
    backgroundColor: '#6366F1',
    borderRadius: 8,
  },
  nextBox: {
    marginTop: 12,
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  nextRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  nextArrow: {
    color: '#F59E0B',
    fontSize: 15,
    fontWeight: '900',
    marginRight: 8,
  },
  nextTextCol: {
    flex: 1,
    marginRight: 8,
  },
  nextTitle: {
    color: '#1E293B',
    fontSize: 12,
    fontWeight: '600',
  },
  subTrack: {
    height: 4,
    backgroundColor: '#E2E8F0',
    borderRadius: 4,
    marginTop: 5,
    overflow: 'hidden',
  },
  subFill: {
    height: '100%',
    backgroundColor: '#F59E0B',
    borderRadius: 4,
  },
  nextCoinPill: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  nextCoinText: {
    color: '#B45309',
    fontSize: 14,
    fontWeight: '800',
  },
  continueBtn: {
    marginTop: 12,
    backgroundColor: '#4F46E5',
    borderRadius: 12,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
  },
  continueText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
});
