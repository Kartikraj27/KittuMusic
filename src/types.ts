/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Track {
  id: string;
  title: string;
  artist: string;
  album: string;
  duration: string;
  youtubeId: string;
  coverUrl: string;
  isCustom?: boolean;
}

export interface Playlist {
  id: string;
  name: string;
  description: string;
  coverUrl: string;
  songs: Track[];
  createdBy: string;
  songCount: number;
}

export interface User {
  username: string;
  isPremium: boolean;
  likedSongsCount: number;
  mobile?: string;
  mongodbId?: string;
  email?: string;
  devices?: {
    deviceId: string;
    deviceName: string;
    os: string;
    lastActive: string;
    ip: string;
  }[];
  twoFactorEnabled?: boolean;
}
