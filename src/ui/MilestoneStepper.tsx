import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { GameZoneMilestone } from '../types';
import {
  getMilestoneProgressFraction,
  getMilestoneProgressLabel,
} from '../utils/progress';

interface MilestoneStepperProps {
  milestones: GameZoneMilestone[];
}

export const MilestoneStepper: React.FC<MilestoneStepperProps> = ({
  milestones,
}) => {
  if (!milestones.length) {
    return (
      <View style={styles.emptyBox}>
        <Text style={styles.emptyText}>
          Complete offer tasks to earn rewards.
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.list}>
      {milestones.map((m, idx) => {
        const isCompleted = Boolean(m.is_completed);
        const progressLabel = !isCompleted
          ? getMilestoneProgressLabel(m)
          : null;
        const fraction = getMilestoneProgressFraction(m);

        return (
          <View
            key={m.id || String(idx)}
            style={[styles.item, isCompleted && styles.itemCompleted]}
          >
            {/* Circle step indicator */}
            <View
              style={[styles.circle, isCompleted && styles.circleCompleted]}
            >
              <Text
                style={[
                  styles.circleText,
                  isCompleted && styles.circleTextCompleted,
                ]}
              >
                {isCompleted ? '✓' : String(idx + 1)}
              </Text>
            </View>

            {/* Title, description & live task progress */}
            <View style={styles.textCol}>
              <Text
                style={[styles.headline, isCompleted && styles.headlineDone]}
              >
                {m.headline || `Task ${idx + 1}`}
              </Text>
              {Boolean(m.description) && (
                <Text style={styles.desc}>{m.description}</Text>
              )}

              {progressLabel && (
                <View style={styles.liveBox}>
                  <View style={styles.livePill}>
                    <Text style={styles.liveText}>
                      Progress: {progressLabel}
                    </Text>
                  </View>
                  <View style={styles.track}>
                    <View
                      style={[styles.fill, { width: `${fraction * 100}%` }]}
                    />
                  </View>
                </View>
              )}
            </View>

            {/* Reward / Claimed badge */}
            {isCompleted ? (
              <View style={styles.claimedBadge}>
                <Text style={styles.claimedText}>✓ Claimed</Text>
              </View>
            ) : (
              <View style={styles.rewardBadge}>
                <Text style={styles.rewardText}>🪙 {m.reward_coins}</Text>
              </View>
            )}
          </View>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  emptyBox: {
    padding: 16,
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  emptyText: {
    color: '#64748B',
    fontSize: 13,
  },
  list: {
    gap: 10,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  itemCompleted: {
    backgroundColor: '#F0FDF4',
    borderColor: '#86EFAC',
  },
  circle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  circleCompleted: {
    backgroundColor: '#16A34A',
  },
  circleText: {
    color: '#475569',
    fontSize: 13,
    fontWeight: '800',
  },
  circleTextCompleted: {
    color: '#FFFFFF',
  },
  textCol: {
    flex: 1,
    marginRight: 8,
  },
  headline: {
    color: '#111827',
    fontSize: 14,
    fontWeight: '700',
  },
  headlineDone: {
    color: '#64748B',
    textDecorationLine: 'line-through',
  },
  desc: {
    color: '#64748B',
    fontSize: 12,
    marginTop: 2,
  },
  liveBox: {
    marginTop: 6,
  },
  livePill: {
    alignSelf: 'flex-start',
    backgroundColor: '#EEF2FF',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  liveText: {
    color: '#4F46E5',
    fontSize: 11,
    fontWeight: '700',
  },
  track: {
    height: 4,
    backgroundColor: '#E2E8F0',
    borderRadius: 4,
    marginTop: 5,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    backgroundColor: '#6366F1',
    borderRadius: 4,
  },
  claimedBadge: {
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  claimedText: {
    color: '#16A34A',
    fontSize: 11,
    fontWeight: '800',
  },
  rewardBadge: {
    backgroundColor: '#1E1B4B',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  rewardText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
  },
});
