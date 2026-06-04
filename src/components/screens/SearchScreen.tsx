/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { Search, X, Play, Loader2, Sparkles, TrendingUp, RefreshCw, VolumeX, Heart } from "lucide-react";
import { Track } from "../../types";
import { PRESET_TRACKS, CATEGORIES } from "../../presetData";

interface SearchScreenProps {
  onTrackPlay: (track: Track) => void;
  activeTrack: Track | null;
  likedSongIds: string[];
  onLikeToggle: (trackId: string) => void;
}

export const SearchScreen: React.FC<SearchScreenProps> = ({
  onTrackPlay,
  activeTrack,
  likedSongIds,
  onLikeToggle,
}) => {
  const [searchVal, setSearchVal] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [searchedTracks, setSearchedTracks] = useState<Track[]>([]);
  const [searchSource, setSearchSource] = useState("");
  const [recentSearches, setRecentSearches] = useState<string[]>([
    "The Weeknd",
    "Lofi Beats",
  ]);

  // Handle live searches
  const executeTrackSearch = async (queryStr: string) => {
    if (!queryStr.trim()) return;
    setIsSearching(true);
    try {
      const response = await fetch("/api/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: queryStr }),
      });
      const data = await response.json();
      if (data && data.results) {
        setSearchedTracks(data.results);
        setSearchSource(data.source || "gemini");
      }
    } catch (err) {
      console.error("Failed to fetch search results from server:", err);
      // Fallback searches
      const fallback = PRESET_TRACKS.filter(
        (t) =>
          t.title.toLowerCase().includes(queryStr.toLowerCase()) ||
          t.artist.toLowerCase().includes(queryStr.toLowerCase())
      );
      setSearchedTracks(fallback.length > 0 ? fallback : PRESET_TRACKS.slice(0, 5));
      setSearchSource("local-cache-fallback");
    } finally {
      setIsSearching(false);
    }
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchVal(e.target.value);
  };

  const handleSearchKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      executeTrackSearch(searchVal);
      // Add to recent searches
      if (searchVal.trim() && !recentSearches.includes(searchVal.trim())) {
        setRecentSearches([searchVal.trim(), ...recentSearches.slice(0, 4)]);
      }
    }
  };

  const clearSearch = () => {
    setSearchVal("");
    setSearchedTracks([]);
    setSearchSource("");
  };

  const removeRecentSearch = (tag: string) => {
    setRecentSearches(recentSearches.filter((item) => item !== tag));
  };

  const handleRecentTagClick = (tag: string) => {
    setSearchVal(tag);
    executeTrackSearch(tag);
  };

  // Curated trendings
  const trendings = [PRESET_TRACKS[6], PRESET_TRACKS[7], PRESET_TRACKS[8]]; // Blinding Lights, Levitating, Heat Waves
  const latestReleases = [PRESET_TRACKS[9], PRESET_TRACKS[10], PRESET_TRACKS[11]]; // Industry Baby, Stay, Bad Habits

  return (
    <div id="search-screen-view" className="space-y-6 pb-32">
      {/* Search Bar Input */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        <input
          type="text"
          value={searchVal}
          onChange={handleSearchChange}
          onKeyPress={handleSearchKeyPress}
          placeholder="Search for songs, artists, or albums"
          className="w-full h-14 pl-12 pr-12 rounded-full bg-gray-950/80 border border-white/10 text-white font-sans text-sm focus:outline-none focus:border-green-500 transition-all focus:ring-1 focus:ring-green-500 placeholder-gray-500 shadow-xl"
        />
        {searchVal && (
          <button
            onClick={clearSearch}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Loading overlay / visual analyzer */}
      {isSearching && (
        <div className="py-12 flex flex-col items-center justify-center text-center space-y-4 rounded-3xl bg-gray-950/20 border border-white/5">
          <div className="relative">
            <Loader2 className="w-12 h-12 text-emerald-400 animate-spin" />
            <Sparkles className="w-5 h-5 text-yellow-400 absolute top-0 right-0 animate-pulse" />
          </div>
          <div>
            <h4 className="font-display font-medium text-white">Connecting Youtube Databases</h4>
            <p className="text-xs text-gray-500 max-w-xs mx-auto px-4 mt-1">
              Gemini AI is parsing queries, resolving copyrights, and mapping optimal streaming references...
            </p>
          </div>
        </div>
      )}

      {/* Search results active view */}
      {!isSearching && searchedTracks.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between px-1">
            <h3 className="font-sans text-sm font-bold text-gray-200">
              Matches Found ({searchedTracks.length})
            </h3>
            {searchSource.includes("gemini") && (
              <span className="text-[10px] font-mono tracking-wider font-semibold text-emerald-400 uppercase bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20 flex items-center gap-1">
                <Sparkles className="w-2.5 h-2.5" /> AI Resolved YouTube IDs
              </span>
            )}
          </div>
          <div className="space-y-2.5">
            {searchedTracks.map((track) => (
              <div
                key={track.id}
                onClick={() => onTrackPlay(track)}
                className={`p-2.5 rounded-xl border flex items-center gap-3.5 transition group cursor-pointer ${
                  activeTrack?.id === track.id
                    ? "bg-slate-900 border-green-500/40"
                    : "glass-panel border-white/5 hover:border-white/15"
                }`}
              >
                <div className="relative w-11 h-11 rounded-lg overflow-hidden flex-shrink-0 bg-gray-900">
                  <img
                    src={track.coverUrl}
                    alt={track.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition"
                  />
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition duration-300">
                    <Play className="w-4 h-4 text-white fill-current" />
                  </div>
                </div>
                <div className="flex-grow min-w-0">
                  <h4 className="text-sm font-bold text-white truncate group-hover:text-green-400 transition">
                    {track.title}
                  </h4>
                  <p className="text-xs text-gray-500 truncate mt-0.5 font-sans">
                    {track.artist} {track.album ? `• ${track.album}` : ""}
                  </p>
                </div>
                <div className="flex items-center gap-2.5 flex-shrink-0">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onLikeToggle(track.id);
                    }}
                    className="p-1.5 transition active:scale-90 cursor-pointer"
                    title="Like Track"
                  >
                    <Heart
                      className={`w-4 h-4 transition ${
                        likedSongIds.includes(track.id)
                          ? "fill-green-500 stroke-green-500 text-green-500 animate-scale-up"
                          : "text-gray-500 hover:text-white"
                      }`}
                    />
                  </button>
                  <span className="text-xs font-mono text-gray-400 pr-1">
                    {track.duration}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Main Standard Categories View (When search is empty or just clean initialized) */}
      {!isSearching && searchedTracks.length === 0 && (
        <div className="space-y-6">
          {/* Trending now horizontal row */}
          <div className="space-y-3.5">
            <div className="flex items-center gap-1.5 text-orange-400">
              <TrendingUp className="w-4 h-4 text-orange-500" />
              <h3 className="font-sans text-sm font-bold text-gray-200">
                Trending Now
              </h3>
            </div>
            <div className="flex gap-4 overflow-x-auto no-scrollbar py-1">
              {trendings.map((track) => (
                <div
                  key={track.id}
                  onClick={() => onTrackPlay(track)}
                  className="flex-shrink-0 w-28 group cursor-pointer"
                >
                  <div className="relative aspect-square rounded-xl overflow-hidden glass-panel border border-white/5 group-hover:border-green-500/30 transition">
                    <img
                      src={track.coverUrl}
                      alt={track.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/45 flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
                      <Play className="w-6 h-6 text-emerald-400 fill-current scale-90 group-hover:scale-100 transition duration-300" />
                    </div>
                  </div>
                  <h4 className="mt-1.5 text-xs font-bold text-gray-200 truncate group-hover:text-green-400 transition">
                    {track.title}
                  </h4>
                  <p className="text-[10px] text-gray-500 truncate">{track.artist}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Recent searches filter list */}
          {recentSearches.length > 0 && (
            <div className="space-y-3">
              <h3 className="font-sans text-sm font-bold text-gray-300">
                Recent Searches
              </h3>
              <div className="flex flex-wrap gap-2.5">
                {recentSearches.map((tag) => (
                  <div
                    key={tag}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-900 border border-white/5 hover:border-white/15 text-xs text-slate-300 transition-all font-sans cursor-pointer select-none"
                  >
                    <span onClick={() => handleRecentTagClick(tag)} className="hover:text-white">
                      {tag}
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        removeRecentSearch(tag);
                      }}
                      className="text-gray-500 hover:text-white cursor-pointer select-none"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* New Releases List */}
          <div className="space-y-3">
            <h3 className="font-sans text-sm font-bold text-gray-200">
              Latest Releases
            </h3>
            <div className="space-y-2.5">
              {latestReleases.map((track) => (
                <div
                  key={track.id}
                  onClick={() => onTrackPlay(track)}
                  className="flex items-center gap-3 p-2 rounded-xl hover:bg-slate-900/40 border border-transparent hover:border-white/5 transition group cursor-pointer"
                >
                  <img
                    src={track.coverUrl}
                    alt={track.title}
                    referrerPolicy="no-referrer"
                    className="w-10 h-10 rounded-lg object-cover bg-slate-900 flex-shrink-0"
                  />
                  <div className="flex-grow min-w-0">
                    <h4 className="text-xs font-bold text-white truncate group-hover:text-green-400 transition">
                      {track.title}
                    </h4>
                    <p className="text-[10px] text-gray-500 truncate mt-0.5">{track.artist}</p>
                  </div>
                  <span className="text-[9px] font-bold text-emerald-400 bg-emerald-500/15 border border-emerald-500/20 rounded px-1.5 py-0.5 tracking-wider uppercase">
                    NEW
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Browse All grid category list */}
          <div className="space-y-3">
            <h3 className="font-sans text-sm font-bold text-gray-200">
              Browse All Categories
            </h3>
            <div className="grid grid-cols-2 gap-3.5">
              {CATEGORIES.map((cat) => (
                <div
                  key={cat.id}
                  onClick={() => handleRecentTagClick(cat.name)}
                  className={`p-4 h-28 rounded-2xl relative overflow-hidden bg-gradient-to-br ${cat.color} hover:scale-[1.01] transition-all group cursor-pointer`}
                >
                  <span className="font-display text-base font-extrabold text-white leading-none relative z-10 capitalize">
                    {cat.name}
                  </span>
                  
                  {/* Category illustrative photo absolute positioning */}
                  <div className="absolute bottom-0 right-0 w-2/3 h-2/3 origin-bottom-right rotate-12 translate-x-3 translate-y-3 overflow-hidden rounded group-hover:scale-110 transition duration-300">
                    <img
                      src={cat.image}
                      alt={cat.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
