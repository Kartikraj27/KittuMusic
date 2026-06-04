/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { Settings, Play, Target, Star, Radio } from "lucide-react";
import { Playlist, Track } from "../../types";
import { PRESET_PLAYLISTS, CATEGORIES } from "../../presetData";

interface HomeScreenProps {
  user: { username: string; isPremium: boolean } | null;
  onPlaylistSelect: (playlist: Playlist) => void;
  onTrackPlay: (track: Track) => void;
  onNavigationChange: (screen: string) => void;
  onSettingsClick: () => void;
  recentlyPlayedTracks: Track[];
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  user,
  onPlaylistSelect,
  onTrackPlay,
  onNavigationChange,
  onSettingsClick,
  recentlyPlayedTracks,
}) => {
  // Recommended for you items
  const recommended = [
    {
      playlistId: "p4",
      title: "Synthwave Soul",
      sub: "Playlist • Kittu Music",
      image: "https://images.unsplash.com/photo-1515462277126-270d878326e5?w=400&auto=format&fit=crop&q=80",
    },
    {
      playlistId: "p2",
      title: "Acoustic Morning",
      sub: "Album • Various Artists",
      image: "https://images.unsplash.com/photo-1510915228340-29c85a43dcfe?w=400&auto=format&fit=crop&q=80",
    },
    {
      playlistId: "p1",
      title: "Midnight City Mix",
      sub: "Playlist • 80s Vibe",
      image: "https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?w=400&auto=format&fit=crop&q=80",
    },
    {
      playlistId: "p3",
      title: "Future Bass",
      sub: "EP • Neon Lights",
      image: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=400&auto=format&fit=crop&q=80",
    },
  ];

  const handlePlaylistClick = (playlistId: string) => {
    const playlist = PRESET_PLAYLISTS.find((p) => p.id === playlistId);
    if (playlist) {
      onPlaylistSelect(playlist);
    }
  };

  return (
    <div id="home-screen-view" className="space-y-8 pb-32 animate-fade-in">
      {/* Header section */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="w-1.5 h-6 bg-green-500 rounded-full" />
          <h2 className="font-display text-2xl font-black text-white">
            Good evening
          </h2>
        </div>
        <button
          onClick={onSettingsClick}
          className="p-2 mr-1 rounded-full bg-slate-900 border border-white/5 hover:border-white/10 text-gray-300 hover:text-white hover:scale-105 active:scale-95 transition cursor-pointer"
          title="Account Settings"
        >
          <Settings className="w-5 h-5" />
        </button>
      </div>

      {/* Section 1: Recently Played (Horizontal Scrollable View) */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-sans text-base font-bold text-gray-200">
            Recently Played
          </h3>
          <span className="text-xs text-gray-500 font-mono">swipe right &rarr;</span>
        </div>
        <div className="flex gap-4 overflow-x-auto no-scrollbar py-2 -mx-2 px-2 pb-3">
          {recentlyPlayedTracks.map((track) => (
            <div
              key={track.id}
              onClick={() => onTrackPlay(track)}
              className="flex-shrink-0 w-28 group cursor-pointer"
            >
              <div className="relative aspect-square rounded-xl overflow-hidden glass-panel border border-white/10 group-hover:border-green-500/30 transition duration-300">
                <img
                  src={track.coverUrl}
                  alt={track.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-110 transition duration-500"
                />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center">
                  <div className="p-2.5 rounded-full bg-green-500 text-black shadow-lg glow-green scale-75 group-hover:scale-100 transition duration-300">
                    <Play className="w-4 h-4 fill-current" />
                  </div>
                </div>
              </div>
              <h4 className="mt-2 text-xs font-semibold text-gray-300 group-hover:text-green-400 transition truncate text-center">
                {track.title}
              </h4>
              <p className="text-[10px] text-gray-500 text-center truncate italic">
                {track.artist}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Section 2: Recommended for You (Grid Structure) */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-sans text-base font-bold text-gray-200">
            Recommended for you
          </h3>
          <button
            onClick={() => onNavigationChange("library")}
            className="text-xs font-semibold text-green-400 hover:underline cursor-pointer"
          >
            See All Playlists
          </button>
        </div>
        <div className="grid grid-cols-2 gap-4">
          {recommended.map((item, idx) => (
            <div
              key={idx}
              onClick={() => handlePlaylistClick(item.playlistId)}
              className="p-3 rounded-2xl glass-panel hover:bg-slate-900/60 transition group cursor-pointer border border-white/5 hover:border-white/15"
            >
              <div className="relative aspect-square w-full rounded-lg overflow-hidden mb-3">
                <img
                  src={item.image}
                  alt={item.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                />
                <div className="absolute bottom-2 right-2 p-2 rounded-full bg-green-500 text-black shadow-lg glow-green translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
                  <Play className="w-3.5 h-3.5 fill-current" />
                </div>
              </div>
              <h4 className="text-xs font-bold text-white truncate group-hover:text-green-400 transition">
                {item.title}
              </h4>
              <p className="text-[10px] text-gray-500 truncate mt-0.5 font-sans">
                {item.sub}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Section 3: Browse Categories */}
      <div className="space-y-4">
        <h3 className="font-sans text-base font-bold text-gray-200">
          Browse Categories
        </h3>
        <div className="grid grid-cols-2 gap-3.5">
          {CATEGORIES.slice(0, 4).map((cat) => (
            <div
              key={cat.id}
              onClick={() => onNavigationChange("search")}
              className={`p-4 h-24 rounded-2xl relative overflow-hidden bg-gradient-to-br ${cat.color} hover:shadow-lg hover:shadow-green-500/5 transition duration-300 group cursor-pointer`}
            >
              <span className="text-sm font-bold text-white tracking-tight relative z-10 block capitalize">
                {cat.name}
              </span>
              
              {/* Image hotlink nested absolutely */}
              <div className="absolute bottom-0 right-0 w-2/3 h-2/3 origin-bottom-right rotate-12 translate-x-4 translate-y-2 overflow-hidden rounded group-hover:scale-110 transition duration-300 select-none">
                <img
                  src={cat.image}
                  alt={cat.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Grid backdrop deco tag */}
              <div className="absolute -bottom-1 -left-2 opacity-5 scale-120 font-bold select-none text-white font-mono uppercase text-3xl">
                {cat.name.slice(0, 3)}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
