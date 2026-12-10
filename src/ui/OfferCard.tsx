import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { GameZoneOffer } from '../types';
import {
  getActiveProgressFraction,
  getActivityLabel,
  getMilestoneProgressFraction,
  getMilestoneProgressLabel,
} from '../utils/progress';

interface OfferCardProps {
  offer: GameZoneOffer;
  onPress: (offer: GameZoneOffer) => void;
}

export const OfferCard: React.FC<OfferCardProps> = ({ offer, onPress }) => {
  const badge =
    offer.milestones.length === 1
      ? 'Instant Payout'
      : offer.total_reward_coins > 500
      ? 'Daily Loot'
      : null;

  const prog = offer.progress;
  const activityLabel = getActivityLabel(prog);
  const hasProgress =
    prog != null &&
    (prog.completed_milestones > 0 ||
      activityLabel != null ||
      prog.status === 'installed' ||
      prog.status === 'clicked');

  let subtitle = offer.description || 'Download & Complete Tasks';
  if (hasProgress && prog) {
    const next = prog.next_milestone;
    const nextProgress = next ? getMilestoneProgressLabel(next) : null;
    if (!next) {
      subtitle = `✓ Completed (${prog.completed_milestones}/${prog.total_milestones})`;
    } else if (nextProgress) {
      subtitle = `🔥 ${nextProgress} • ${prog.completed_milestones}/${prog.total_milestones} Tasks`;
    } else if (activityLabel) {
      subtitle = `🔥 ${activityLabel} • Next: ${next.headline}`;
    } else {
      subtitle = `🔥 Next: ${next.headline} (${prog.completed_milestones}/${prog.total_milestones})`;
    }
  } else if (offer.milestones.length > 0 && offer.milestones[0].headline) {
    subtitle = `1.${offer.milestones[0].headline}`;
  }

  const barValue =
    hasProgress && prog
      ? prog.completed_milestones > 0
        ? getActiveProgressFraction(prog)
        : prog.next_milestone
        ? getMilestoneProgressFraction(prog.next_milestone)
        : 0
      : 0;

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={() => onPress(offer)}
      style={styles.card}
    >
      {badge && (
        <View style={styles.ribbon}>
          <Text style={styles.ribbonText}>{badge}</Text>
        </View>
      )}

      <View style={styles.row}>
        {/* App Icon */}
        <View style={styles.iconBox}>
          {offer.icon_url ? (
            <Image
              source={{ uri: offer.icon_url }}
              style={styles.iconImg}
              resizeMode="cover"
            />
          ) : (
            <Text style={styles.iconFallback}>🎮</Text>
          )}
        </View>

        {/* Title & Live Progress Subtitle */}
        <View style={styles.infoCol}>
          <Text style={styles.title} numberOfLines={1}>
            {offer.title}
          </Text>
          <Text
            style={[styles.subtitle, hasProgress && styles.subtitleActive]}
            numberOfLines={1}
          >
            {subtitle}
          </Text>
          {hasProgress && barValue > 0 && (
            <View style={styles.progressTrack}>
              <View
                style={[styles.progressFill, { width: `${barValue * 100}%` }]}
              />
            </View>
          )}
        </View>

        {/* Coin Pill & View >> */}
        <View style={styles.rightCol}>
          <View style={styles.coinPill}>
            <View style={styles.coinCircle}>
              <Text style={styles.coinG}>G</Text>
            </View>
            <Text style={styles.coinText}>
              {offer.total_reward_coins.toFixed(2)}
            </Text>
          </View>
          <Text style={styles.viewText}>View »</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginVertical: 6,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    padding: 14,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
    position: 'relative',
  },
  ribbon: {
    position: 'absolute',
    top: 0,
    right: 14,
    backgroundColor: '#DC2626',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderBottomLeftRadius: 8,
    borderBottomRightRadius: 8,
    zIndex: 2,
  },
  ribbonText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconBox: {
    width: 56,
    height: 56,
    borderRadius: 15,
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
    fontSize: 26,
  },
  infoCol: {
    flex: 1,
    marginLeft: 12,
    marginRight: 10,
  },
  title: {
    color: '#111827',
    fontSize: 15,
    fontWeight: '800',
  },
  subtitle: {
    color: '#6B7280',
    fontSize: 12,
    fontWeight: '500',
    marginTop: 3,
  },
  subtitleActive: {
    color: '#16A34A',
    fontWeight: '700',
  },
  progressTrack: {
    height: 4,
    backgroundColor: '#E2E8F0',
    borderRadius: 4,
    marginTop: 5,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#16A34A',
    borderRadius: 4,
  },
  rightCol: {
    alignItems: 'flex-end',
  },
  coinPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E1B4B',
    borderWidth: 1,
    borderColor: '#312E81',
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  coinCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#F59E0B',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 5,
  },
  coinG: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '900',
  },
  coinText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
  viewText: {
    color: '#1E1B4B',
    fontSize: 11,
    fontWeight: '700',
    marginTop: 5,
  },
});
