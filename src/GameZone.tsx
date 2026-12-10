import React from 'react';
import { GameZoneApiClient } from './api/GameZoneApiClient';
import { GameZoneConfig } from './types';
import { GameZoneOfferwallModal } from './ui/GameZoneOfferwallModal';

/**
 * Main entry point for the GameZone React Native SDK.
 */
export class GameZone {
  private static _instance: GameZone | null = null;
  private _client: GameZoneApiClient | null = null;

  private constructor() {}

  static get instance(): GameZone {
    if (!GameZone._instance) {
      GameZone._instance = new GameZone();
    }
    return GameZone._instance;
  }

  /**
   * Initializes the SDK once with your public `appId` (no `baseUrl` required).
   */
  initialize(config: GameZoneConfig): void {
    this._client = new GameZoneApiClient(config);
  }

  get apiClient(): GameZoneApiClient {
    if (!this._client) {
      throw new Error(
        'GameZone SDK is not initialized. Call GameZone.instance.initialize({ appId: "..." }) first.'
      );
    }
    return this._client;
  }
}

export interface GameZoneOfferwallComponentProps {
  visible: boolean;
  userId: string;
  userTier?: number;
  onClose: () => void;
}

/**
 * Drop-in Offerwall Modal component for React Native.
 */
export const GameZoneOfferwall: React.FC<GameZoneOfferwallComponentProps> = ({
  visible,
  userId,
  userTier = 1,
  onClose,
}) => {
  return (
    <GameZoneOfferwallModal
      visible={visible}
      apiClient={GameZone.instance.apiClient}
      userId={userId}
      userTier={userTier}
      onClose={onClose}
    />
  );
};
