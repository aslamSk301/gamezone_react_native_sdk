import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  AppState,
  Image,
  Linking,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { GameZoneApiClient } from '../api/GameZoneApiClient';
import { GameZoneOffer } from '../types';
import { getActivityLabel } from '../utils/progress';
import { MilestoneStepper } from './MilestoneStepper';

interface OfferDetailsModalProps {
  visible: boolean;
  offer: GameZoneOffer | null;
  apiClient: GameZoneApiClient;
  userId: string;
  userTier: number;
  onClose: () => void;
  onOfferLaunched: () => void;
}

export const OfferDetailsModal: React.FC<OfferDetailsModalProps> = ({
  visible,
  offer,
  apiClient,
  userId,
  userTier,
  onClose,
  onOfferLaunched,
}) => {
  const [liveOffer, setLiveOffer] = useState<GameZoneOffer | null>(offer);
  const [launching, setLaunching] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLiveOffer(offer);
    setError(null);
  }, [offer]);

  useEffect(() => {
    if (!visible || !offer) return;
    let cancelled = false;

    const refresh = async () => {
      try {
        const res = await apiClient.fetchOffers({ userId, userTier });
        if (cancelled) return;
        const active = res.active_offers?.find((a) => a.id === offer.id);
        if (active) {
          setLiveOffer({
            ...active,
            milestones:
              active.progress.milestones.length > 0
                ? active.progress.milestones
                : active.milestones,
          });
          return;
        }
        const found = res.offers.find((o) => o.id === offer.id);
        if (found) setLiveOffer(found);
      } catch {
        // silent background sync
      }
    };

    refresh();
    const timer = setInterval(refresh, 8000);
    const sub = AppState.addEventListener('change', (nextState: string) => {
      if (nextState === 'active') {
        refresh();
      }
    });

    return () => {
      cancelled = true;
      clearInterval(timer);
      sub.remove();
    };
  }, [visible, offer?.id, apiClient, userId, userTier]);

  if (!liveOffer) return null;

  const prog = liveOffer.progress;
  const activityLabel = getActivityLabel(prog);

  const handlePlayNow = async () => {
    setLaunching(true);
    setError(null);
    try {
      const launchRes = await apiClient.launchOffer({
        offerId: liveOffer.id,
        userId,
        userTier,
      });

      const playUrl = launchRes.play_store_url;
      if (playUrl) {
        const canOpen = await Linking.canOpenURL(playUrl);
        if (canOpen) {
          await Linking.openURL(playUrl);
        } else if (liveOffer.package_name) {
          await Linking.openURL(
            `market://details?id=${liveOffer.package_name}`
          );
        }
      }
      onOfferLaunched();
      onClose();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Unable to launch offer');
      setLaunching(false);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.handle} />

          {/* Header */}
          <View style={styles.header}>
            <View style={styles.iconBox}>
              {liveOffer.icon_url ? (
                <Image
                  source={{ uri: liveOffer.icon_url }}
                  style={styles.iconImg}
                />
              ) : (
                <Text style={styles.iconFallback}>🎮</Text>
              )}
            </View>

            <View style={styles.headerInfo}>
              <Text style={styles.title} numberOfLines={1}>
                {liveOffer.title}
              </Text>
              <View style={styles.rewardRow}>
                <View style={styles.coinPill}>
                  <Text style={styles.coinText}>
                    🪙 {liveOffer.total_reward_coins}
                  </Text>
                </View>
                {prog && prog.completed_milestones > 0 ? (
                  <Text style={styles.progressDoneText}>
                    {prog.completed_milestones}/{prog.total_milestones} Done (+
                    {prog.earned_reward_coins})
                  </Text>
                ) : activityLabel ? (
                  <Text style={styles.progressDoneText}>{activityLabel}</Text>
                ) : (
                  <Text style={styles.totalLabel}>Total Reward</Text>
                )}
              </View>
            </View>

            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Text style={styles.closeText}>✕</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.divider} />

          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            {Boolean(liveOffer.description) && (
              <Text style={styles.description}>{liveOffer.description}</Text>
            )}

            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Tasks to Complete</Text>
              <Text style={styles.stepCount}>
                {liveOffer.milestones.length} Step
                {liveOffer.milestones.length === 1 ? '' : 's'}
              </Text>
            </View>

            <MilestoneStepper milestones={liveOffer.milestones} />

            <View style={styles.rulesBox}>
              <Text style={styles.rulesTitle}>ℹ️ Important Rules</Text>
              <Text style={styles.rulesText}>
                • Must be a new user (first time installing this app).{'\n'}• Do
                not use VPN, ad-blockers, or private DNS.{'\n'}• Rewards are
                credited automatically upon completing each milestone.
              </Text>
            </View>

            {error && (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>{error}</Text>
              </View>
            )}
          </ScrollView>

          {/* Bottom CTA */}
          <View style={styles.footer}>
            <TouchableOpacity
              activeOpacity={0.85}
              disabled={launching}
              onPress={handlePlayNow}
              style={[styles.playBtn, launching && styles.playBtnDisabled]}
            >
              {launching ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.playText}>
                  Play Now &amp; Earn {liveOffer.total_reward_coins} 🪙
                </Text>
              )}
            </TouchableOpacity>
          </View>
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
    maxHeight: '88%',
  },
  handle: {
    width: 44,
    height: 5,
    borderRadius: 10,
    backgroundColor: '#E5E7EB',
    alignSelf: 'center',
    marginTop: 12,
    marginBottom: 8,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  iconBox: {
    width: 54,
    height: 54,
    borderRadius: 16,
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
  headerInfo: {
    flex: 1,
    marginLeft: 14,
  },
  title: {
    color: '#111827',
    fontSize: 18,
    fontWeight: '800',
  },
  rewardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 5,
    gap: 8,
  },
  coinPill: {
    backgroundColor: '#1E1B4B',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  coinText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  progressDoneText: {
    color: '#16A34A',
    fontSize: 12,
    fontWeight: '800',
    flexShrink: 1,
  },
  totalLabel: {
    color: '#64748B',
    fontSize: 12,
  },
  closeBtn: {
    padding: 8,
  },
  closeText: {
    color: '#64748B',
    fontSize: 18,
    fontWeight: '700',
  },
  divider: {
    height: 1,
    backgroundColor: '#E5E7EB',
  },
  scroll: {
    flexGrow: 0,
  },
  scrollContent: {
    padding: 20,
  },
  description: {
    color: '#475569',
    fontSize: 13,
    lineHeight: 19,
    marginBottom: 18,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    color: '#111827',
    fontSize: 15,
    fontWeight: '800',
  },
  stepCount: {
    color: '#4F46E5',
    fontSize: 12,
    fontWeight: '700',
  },
  rulesBox: {
    marginTop: 20,
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 14,
  },
  rulesTitle: {
    color: '#111827',
    fontSize: 13,
    fontWeight: '800',
    marginBottom: 6,
  },
  rulesText: {
    color: '#475569',
    fontSize: 12,
    lineHeight: 18,
  },
  errorBox: {
    marginTop: 14,
    backgroundColor: '#FEF2F2',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FECACA',
    padding: 12,
  },
  errorText: {
    color: '#DC2626',
    fontSize: 12,
    fontWeight: '600',
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 24,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  playBtn: {
    backgroundColor: '#4F46E5',
    borderRadius: 14,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playBtnDisabled: {
    opacity: 0.7,
  },
  playText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
});
