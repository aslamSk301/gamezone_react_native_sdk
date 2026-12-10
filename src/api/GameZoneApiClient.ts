import {
  GameZoneActiveOffersResponse,
  GameZoneConfig,
  GameZoneLaunchResponse,
  GameZoneOffersResponse,
} from '../types';
import { mergeActiveProgressIntoOffers } from '../utils/progress';

export const DEFAULT_GAMEZONE_BASE_URL =
  'https://game-zone.faridsapadiya21.workers.dev';

/**
 * HTTP Client for GameZone Publisher REST API with 0ms in-memory caching,
 * catalog_hash change detection, and live progress merging.
 */
export class GameZoneApiClient {
  public readonly config: GameZoneConfig;
  private readonly cleanBaseUrl: string;

  private static memoryCachedOffers: GameZoneOffersResponse | null = null;
  private static termsAccepted = false;

  constructor(config: GameZoneConfig) {
    this.config = config;
    const rawUrl = config.baseUrl || DEFAULT_GAMEZONE_BASE_URL;
    this.cleanBaseUrl = rawUrl.endsWith('/') ? rawUrl.slice(0, -1) : rawUrl;
  }

  static getCachedOffers(): GameZoneOffersResponse | null {
    return GameZoneApiClient.memoryCachedOffers;
  }

  static saveToCache(response: GameZoneOffersResponse): void {
    GameZoneApiClient.memoryCachedOffers = response;
  }

  static clearCache(): void {
    GameZoneApiClient.memoryCachedOffers = null;
  }

  static hasAcceptedTerms(): boolean {
    return GameZoneApiClient.termsAccepted;
  }

  static setAcceptedTerms(): void {
    GameZoneApiClient.termsAccepted = true;
  }

  private buildHeaders(
    userId: string,
    userTier: number,
    clientHash?: string | null
  ): Record<string, string> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      Authorization: `Bearer ${this.config.appId.trim()}`,
      'x-external-user-id': userId,
      'x-user-tier': String(userTier),
    };
    if (clientHash) {
      headers['If-None-Match'] = clientHash;
    }
    return headers;
  }

  async fetchOffers(params: {
    userId: string;
    userTier?: number;
    limit?: number;
    offset?: number;
    forceRefresh?: boolean;
  }): Promise<GameZoneOffersResponse> {
    const {
      userId,
      userTier = 1,
      limit = 50,
      offset = 0,
      forceRefresh = false,
    } = params;

    const cached = GameZoneApiClient.getCachedOffers();
    const clientHash = forceRefresh ? null : cached?.catalog_hash;

    const query = new URLSearchParams({
      limit: String(limit),
      offset: String(offset),
      external_user_id: userId,
      user_tier: String(userTier),
    });

    if (clientHash) {
      query.set('catalog_hash', clientHash);
    }

    const url = `${this.cleanBaseUrl}/api/v1/publisher/offers?${query.toString()}`;
    const res = await fetch(url, {
      method: 'GET',
      headers: this.buildHeaders(userId, userTier, clientHash),
    });

    if (!res.ok) {
      if (!forceRefresh && cached) return cached;
      let errMsg = `Failed to load offers (${res.status})`;
      try {
        const errJson = await res.json();
        if (errJson?.message) errMsg = errJson.message;
      } catch {
        // ignore
      }
      throw new Error(errMsg);
    }

    const parsed = (await res.json()) as GameZoneOffersResponse;

    if (parsed.not_modified && cached) {
      if (parsed.active_offers && parsed.active_offers.length > 0) {
        const merged: GameZoneOffersResponse = {
          ...cached,
          not_modified: true,
          offers: mergeActiveProgressIntoOffers(
            cached.offers,
            parsed.active_offers
          ),
          active_offers: parsed.active_offers,
        };
        GameZoneApiClient.saveToCache(merged);
        return merged;
      }
      return cached;
    }

    GameZoneApiClient.saveToCache(parsed);
    return parsed;
  }

  async fetchActiveOffers(params: {
    userId: string;
    userTier?: number;
  }): Promise<GameZoneActiveOffersResponse> {
    const { userId, userTier = 1 } = params;
    const query = new URLSearchParams({
      external_user_id: userId,
      user_tier: String(userTier),
    });

    const url = `${this.cleanBaseUrl}/api/v1/publisher/offers/active?${query.toString()}`;
    const res = await fetch(url, {
      method: 'GET',
      headers: this.buildHeaders(userId, userTier),
    });

    if (!res.ok) {
      throw new Error(`Failed to load active offers (${res.status})`);
    }

    return (await res.json()) as GameZoneActiveOffersResponse;
  }

  async launchOffer(params: {
    offerId: string;
    userId: string;
    userTier?: number;
  }): Promise<GameZoneLaunchResponse> {
    const { offerId, userId, userTier = 1 } = params;
    const url = `${this.cleanBaseUrl}/api/v1/publisher/offers/${offerId}/launch`;

    const res = await fetch(url, {
      method: 'POST',
      headers: this.buildHeaders(userId, userTier),
    });

    if (!res.ok) {
      let errMsg = `Failed to launch offer (${res.status})`;
      try {
        const errJson = await res.json();
        if (errJson?.message) errMsg = errJson.message;
      } catch {
        // ignore
      }
      throw new Error(errMsg);
    }

    return (await res.json()) as GameZoneLaunchResponse;
  }
}
