import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  AppState,
  FlatList,
  Modal,
  Platform,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { GameZoneApiClient } from '../api/GameZoneApiClient';
import { GameZoneActiveOffer, GameZoneOffer } from '../types';
import { mergeActiveProgressIntoOffers } from '../utils/progress';
import { ActiveOfferCard } from './ActiveOfferCard';
import { OfferCard } from './OfferCard';
import { OfferDetailsModal } from './OfferDetailsModal';
import { TermsOfUsageModal } from './TermsOfUsageModal';

export interface GameZoneOfferwallProps {
  visible: boolean;
  apiClient: GameZoneApiClient;
  userId: string;
  userTier?: number;
  onClose: () => void;
}

type FilterType = 'all' | 'one-step' | 'multi-reward' | 'gaming';
type SortOrder = 'none' | 'high' | 'low';

export const GameZoneOfferwallModal: React.FC<GameZoneOfferwallProps> = ({
  visible,
  apiClient,
  userId,
  userTier = 1,
  onClose,
}) => {
  const [allOffers, setAllOffers] = useState<GameZoneOffer[]>([]);
  const [activeOffers, setActiveOffers] = useState<GameZoneActiveOffer[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const [mainTab, setMainTab] = useState<'all' | 'my'>('all');
  const [mySubTab, setMySubTab] = useState<'ongoing' | 'incomplete'>('ongoing');
  const [filter, setFilter] = useState<FilterType>('all');
  const [sortOrder, setSortOrder] = useState<SortOrder>('none');

  const [showTerms, setShowTerms] = useState<boolean>(false);
  const [selectedOffer, setSelectedOffer] = useState<GameZoneOffer | null>(
    null
  );

  const isSyncingRef = useRef(false);

  const refreshLiveProgress = useCallback(
    async (force = false) => {
      if (isSyncingRef.current || !visible) return;
      isSyncingRef.current = true;
      try {
        const [offersRes, activeRes] = await Promise.allSettled([
          apiClient.fetchOffers({ userId, userTier, forceRefresh: force }),
          apiClient.fetchActiveOffers({ userId, userTier }),
        ]);

        let nextOffers: GameZoneOffer[] | null = null;
        let nextActive: GameZoneActiveOffer[] = [];

        if (offersRes.status === 'fulfilled') {
          nextOffers = offersRes.value.offers;
          if (offersRes.value.active_offers?.length) {
            nextActive = offersRes.value.active_offers;
          }
          setError(null);
        } else {
          setAllOffers((prev) => {
            if (prev.length === 0) {
              setError(
                offersRes.reason instanceof Error
                  ? offersRes.reason.message
                  : 'Could not load offers'
              );
            }
            return prev;
          });
        }

        if (activeRes.status === 'fulfilled') {
          nextActive = activeRes.value.offers;
        }

        if (nextOffers !== null) {
          const merged = mergeActiveProgressIntoOffers(nextOffers, nextActive);
          setAllOffers(merged);
          setActiveOffers(nextActive);
        } else if (activeRes.status === 'fulfilled') {
          setActiveOffers(nextActive);
          setAllOffers((prev) => mergeActiveProgressIntoOffers(prev, nextActive));
        }
      } finally {
        setLoading(false);
        setRefreshing(false);
        isSyncingRef.current = false;
      }
    },
    [visible, apiClient, userId, userTier]
  );

  useEffect(() => {
    if (!visible) return;

    if (!GameZoneApiClient.hasAcceptedTerms()) {
      setShowTerms(true);
    }

    setLoading(true);
    setAllOffers([]);
    setActiveOffers([]);
    setError(null);
    refreshLiveProgress(true);

    const sub = AppState.addEventListener('change', (state: string) => {
      if (state === 'active') {
        refreshLiveProgress(true);
      }
    });

    return () => {
      sub.remove();
    };
  }, [visible, refreshLiveProgress]);

  const displayedOffers = useMemo(() => {
    let list = [...allOffers];
    if (filter === 'one-step') {
      list = list.filter((o) => o.milestones.length <= 1);
    } else if (filter === 'multi-reward') {
      list = list.filter((o) => o.milestones.length > 1);
    } else if (filter === 'gaming') {
      list = list.filter(
        (o) =>
          o.package_name.toLowerCase().includes('game') ||
          o.title.toLowerCase().includes('game') ||
          o.milestones.some(
            (m) => m.type === 'complete_level' || m.type === 'reach_score'
          )
      );
    }

    if (sortOrder === 'high') {
      list.sort((a, b) => b.total_reward_coins - a.total_reward_coins);
    } else if (sortOrder === 'low') {
      list.sort((a, b) => a.total_reward_coins - b.total_reward_coins);
    }
    return list;
  }, [allOffers, filter, sortOrder]);

  const cycleSort = () => {
    setSortOrder((prev) =>
      prev === 'none' ? 'high' : prev === 'high' ? 'low' : 'none'
    );
  };

  const toggleFilter = (target: FilterType) => {
    setFilter((prev) => (prev === target ? 'all' : target));
  };

  const sortLabel =
    sortOrder === 'high'
      ? 'High ↓'
      : sortOrder === 'low'
      ? 'Low ↑'
      : 'Sort ▾';

  return (
    <Modal
      visible={visible}
      animationType="slide"
      supportedOrientations={['portrait']}
      onRequestClose={onClose}
    >
      <SafeAreaView style={styles.safeRoot}>
        <StatusBar barStyle="light-content" backgroundColor="#0F172A" />

        {/* 1. Top Publisher Banner */}
        <View style={styles.banner}>
          <View style={styles.bannerLeft}>
            <Text style={styles.appName}>
              {apiClient.config.appName || 'GameZone'}
            </Text>
            <Text style={styles.bannerHeadline}>
              Play Games.{'\n'}Earn Rewards.
            </Text>
            <Text style={styles.bannerSub}>
              Surveys • Ads • Referrals • Gift Cards
            </Text>
            <View style={styles.bannerAccent} />
          </View>

          <View style={styles.logoCard}>
            <Text style={styles.logoIcon}>🎮</Text>
            <Text style={styles.logoText}>GZ</Text>
          </View>

          <TouchableOpacity onPress={onClose} style={styles.closeCircle}>
            <Text style={styles.closeX}>✕</Text>
          </TouchableOpacity>
        </View>

        {/* 2. Main Tabs: All Offers vs My offers */}
        <View style={styles.tabBar}>
          <TouchableOpacity
            style={[styles.tabItem, mainTab === 'all' && styles.tabItemActive]}
            onPress={() => setMainTab('all')}
          >
            <Text
              style={[
                styles.tabText,
                mainTab === 'all' && styles.tabTextActive,
              ]}
            >
              ⊞ All Offers
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tabItem, mainTab === 'my' && styles.tabItemActive]}
            onPress={() => setMainTab('my')}
          >
            <Text
              style={[
                styles.tabText,
                mainTab === 'my' && styles.tabTextActive,
              ]}
            >
              🕒 My offers
            </Text>
          </TouchableOpacity>
        </View>

        {/* 3. Tab Body */}
        {mainTab === 'all' ? (
          <View style={styles.body}>
            {/* Filter Pills */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.filterScroll}
              contentContainerStyle={styles.filterContent}
            >
              <TouchableOpacity style={styles.sortChip} onPress={cycleSort}>
                <Text style={styles.sortChipText}>{sortLabel}</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.filterChip,
                  filter === 'one-step' && styles.filterChipActive,
                ]}
                onPress={() => toggleFilter('one-step')}
              >
                <Text
                  style={[
                    styles.filterText,
                    filter === 'one-step' && styles.filterTextActive,
                  ]}
                >
                  One-Step
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.filterChip,
                  filter === 'multi-reward' && styles.filterChipActive,
                ]}
                onPress={() => toggleFilter('multi-reward')}
              >
                <Text
                  style={[
                    styles.filterText,
                    filter === 'multi-reward' && styles.filterTextActive,
                  ]}
                >
                  Multi-Reward
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.filterChip,
                  filter === 'gaming' && styles.filterChipActive,
                ]}
                onPress={() => toggleFilter('gaming')}
              >
                <Text
                  style={[
                    styles.filterText,
                    filter === 'gaming' && styles.filterTextActive,
                  ]}
                >
                  Gaming
                </Text>
              </TouchableOpacity>
            </ScrollView>

            {loading && allOffers.length === 0 ? (
              <View style={styles.center}>
                <ActivityIndicator size="large" color="#7C3AED" />
              </View>
            ) : error && allOffers.length === 0 ? (
              <View style={styles.center}>
                <Text style={styles.errorMsg}>{error}</Text>
                <TouchableOpacity
                  style={styles.retryBtn}
                  onPress={() => refreshLiveProgress(true)}
                >
                  <Text style={styles.retryText}>Retry</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <FlatList
                data={displayedOffers}
                keyExtractor={(item: GameZoneOffer) => item.id}
                contentContainerStyle={styles.listContent}
                refreshControl={
                  <RefreshControl
                    refreshing={refreshing}
                    onRefresh={() => {
                      setRefreshing(true);
                      refreshLiveProgress(true);
                    }}
                    colors={['#16A34A']}
                  />
                }
                ListEmptyComponent={
                  <View style={styles.center}>
                    <Text style={styles.emptyMsg}>
                      No offers match the selected filter.
                    </Text>
                  </View>
                }
                renderItem={({ item }: { item: GameZoneOffer }) => (
                  <OfferCard offer={item} onPress={setSelectedOffer} />
                )}
              />
            )}
          </View>
        ) : (
          <View style={styles.body}>
            {/* Sub-tabs: Ongoing vs Incomplete */}
            <View style={styles.subTabRow}>
              <TouchableOpacity
                style={[
                  styles.subTabPill,
                  mySubTab === 'ongoing' && styles.subTabPillActive,
                ]}
                onPress={() => setMySubTab('ongoing')}
              >
                <Text
                  style={[
                    styles.subTabText,
                    mySubTab === 'ongoing' && styles.subTabTextActive,
                  ]}
                >
                  Ongoing
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.subTabPill,
                  mySubTab === 'incomplete' && styles.subTabPillActive,
                ]}
                onPress={() => setMySubTab('incomplete')}
              >
                <Text
                  style={[
                    styles.subTabText,
                    mySubTab === 'incomplete' && styles.subTabTextActive,
                  ]}
                >
                  Incomplete
                </Text>
              </TouchableOpacity>
            </View>

            {mySubTab === 'ongoing' && activeOffers.length > 0 ? (
              <FlatList
                data={activeOffers}
                keyExtractor={(item: GameZoneActiveOffer) => item.id}
                contentContainerStyle={styles.listContent}
                refreshControl={
                  <RefreshControl
                    refreshing={refreshing}
                    onRefresh={() => {
                      setRefreshing(true);
                      refreshLiveProgress(true);
                    }}
                    colors={['#16A34A']}
                  />
                }
                renderItem={({ item }: { item: GameZoneActiveOffer }) => (
                  <ActiveOfferCard
                    activeOffer={item}
                    onPress={(offer) => setSelectedOffer(offer)}
                  />
                )}
              />
            ) : (
              <View style={styles.oopsContainer}>
                <Text style={styles.oopsTitle}>OOPS!</Text>
                <Text style={styles.oopsSub}>
                  {mySubTab === 'ongoing'
                    ? 'Currently, there are no ongoing offers.'
                    : 'Currently, there are no incomplete offers.'}
                </Text>
              </View>
            )}
          </View>
        )}

        {/* First-time Terms Sheet */}
        <TermsOfUsageModal
          visible={showTerms}
          onAccept={() => {
            GameZoneApiClient.setAcceptedTerms();
            setShowTerms(false);
          }}
          onReject={() => {
            setShowTerms(false);
            onClose();
          }}
        />

        {/* Offer Details & Live Tasks Sheet */}
        <OfferDetailsModal
          visible={selectedOffer !== null}
          offer={selectedOffer}
          apiClient={apiClient}
          userId={userId}
          userTier={userTier}
          onClose={() => setSelectedOffer(null)}
          onOfferLaunched={() => {
            refreshLiveProgress(true);
            setMainTab('my');
          }}
        />
      </SafeAreaView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  safeRoot: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  banner: {
    backgroundColor: '#0F172A',
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'android' ? 18 : 14,
    paddingBottom: 18,
    flexDirection: 'row',
    alignItems: 'center',
  },
  bannerLeft: {
    flex: 1,
  },
  appName: {
    color: '#94A3B8',
    fontSize: 12,
    fontWeight: '600',
  },
  bannerHeadline: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '900',
    lineHeight: 26,
    marginTop: 6,
  },
  bannerSub: {
    color: '#CBD5E1',
    fontSize: 10,
    fontWeight: '500',
    marginTop: 6,
  },
  bannerAccent: {
    width: 32,
    height: 3,
    backgroundColor: '#38BDF8',
    borderRadius: 2,
    marginTop: 8,
  },
  logoCard: {
    width: 78,
    height: 78,
    borderRadius: 20,
    backgroundColor: '#1E293B',
    borderWidth: 1.5,
    borderColor: '#38BDF8',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  logoIcon: {
    fontSize: 30,
  },
  logoText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '900',
    marginTop: 2,
  },
  closeCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-start',
  },
  closeX: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  tabItem: {
    flex: 1,
    paddingVertical: 14,
    alignItems: 'center',
    borderBottomWidth: 3,
    borderBottomColor: 'transparent',
  },
  tabItemActive: {
    borderBottomColor: '#16A34A',
  },
  tabText: {
    color: '#6B7280',
    fontSize: 15,
    fontWeight: '600',
  },
  tabTextActive: {
    color: '#111827',
    fontWeight: '800',
  },
  body: {
    flex: 1,
  },
  filterScroll: {
    flexGrow: 0,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  filterContent: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 8,
    flexDirection: 'row',
    alignItems: 'center',
  },
  sortChip: {
    backgroundColor: '#6D28D9',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
  },
  sortChipText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  filterChip: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#D1D5DB',
  },
  filterChipActive: {
    backgroundColor: '#1E1B4B',
    borderColor: '#1E1B4B',
  },
  filterText: {
    color: '#374151',
    fontSize: 13,
    fontWeight: '600',
  },
  filterTextActive: {
    color: '#FFFFFF',
    fontWeight: '800',
  },
  listContent: {
    paddingVertical: 8,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  errorMsg: {
    color: '#475569',
    textAlign: 'center',
    marginBottom: 14,
  },
  retryBtn: {
    backgroundColor: '#7C3AED',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
  },
  retryText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  emptyMsg: {
    color: '#6B7280',
    fontSize: 14,
  },
  subTabRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
  },
  subTabPill: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 24,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
  },
  subTabPillActive: {
    backgroundColor: '#16A34A',
  },
  subTabText: {
    color: '#1E293B',
    fontSize: 14,
    fontWeight: '700',
  },
  subTabTextActive: {
    color: '#FFFFFF',
  },
  oopsContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  oopsTitle: {
    fontSize: 28,
    fontWeight: '900',
    color: '#1E293B',
    letterSpacing: 1,
  },
  oopsSub: {
    color: '#64748B',
    fontSize: 14,
    marginTop: 8,
    textAlign: 'center',
  },
});
