export interface GameZoneConfig {
  /** Unique application ID provided by GameZone (e.g. `ow_your_app_id_here`). */
  appId: string;
  /** Optional custom app name shown in the Offerwall banner. */
  appName?: string;
  /** Optional base URL override (defaults to production GameZone server). */
  baseUrl?: string;
  /** Optional primary accent color (default `#6366F1`). */
  primaryColor?: string;
  /** Optional coin highlight color (default `#F59E0B`). */
  coinColor?: string;
}

export interface GameZoneMilestone {
  id: string;
  type: string;
  target: string | number;
  reward_coins: number;
  headline: string;
  description: string;
  is_completed?: boolean;
  current_value?: number | null;
  target_value?: number | null;
}

export interface GameZoneActiveProgress {
  total_milestones: number;
  completed_milestones: number;
  total_reward_coins: number;
  earned_reward_coins: number;
  status: string | null;
  current_level?: number | null;
  current_score?: number | null;
  current_play_minutes?: number | null;
  milestones: GameZoneMilestone[];
  next_milestone: GameZoneMilestone | null;
}

export interface GameZoneOffer {
  id: string;
  title: string;
  description: string | null;
  package_name: string;
  icon_url: string | null;
  total_reward_coins: number;
  milestones: GameZoneMilestone[];
  progress?: GameZoneActiveProgress;
}

export interface GameZoneActiveOffer extends GameZoneOffer {
  progress: GameZoneActiveProgress;
}

export interface GameZoneOffersResponse {
  ok: boolean;
  not_modified?: boolean;
  catalog_hash?: string;
  application: {
    app_id: string;
    app_name: string;
  };
  user: {
    user_id: string;
    user_tier: number;
  };
  total_offers: number;
  offers: GameZoneOffer[];
  active_offers?: GameZoneActiveOffer[];
}

export interface GameZoneActiveOffersResponse {
  ok: boolean;
  application: {
    app_id: string;
    app_name: string;
  };
  user: {
    user_id: string;
    user_tier: number;
  };
  total_active_offers: number;
  offers: GameZoneActiveOffer[];
}

export interface GameZoneLaunchResponse {
  ok: boolean;
  tracking_id: string;
  package_name: string;
  play_store_url: string;
}
