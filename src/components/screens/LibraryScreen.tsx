/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Search, Settings, ArrowUpDown, Plus, Heart, Music, Play, X } from "lucide-react";
import { Playlist } from "../../types";

interface LibraryScreenProps {
  playlists: Playlist[];
  onPlaylistSelect: (playlist: Playlist) => void;
  onCreatePlaylist: (name: string, desc: string) => void;
}

export const LibraryScreen: React.FC<LibraryScreenProps> = ({
  playlists,
  onPlaylistSelect,
  onCreatePlaylist,
}) => {
  const [activeFilter, setActiveFilter] = useState("playlists");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newPlaylistName, setNewPlaylistName] = useState("");
  const [newPlaylistDesc, setNewPlaylistDesc] = useState("");

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPlaylistName.trim()) {
      onCreatePlaylist(newPlaylistName.trim(), newPlaylistDesc.trim());
      setNewPlaylistName("");
      setNewPlaylistDesc("");
      setShowCreateModal(false);
    }
  };

  const likedSongsPlaylist = playlists.find((p) => p.id === "liked");
  const otherPlaylists = playlists.filter((p) => p.id !== "liked");

  return (
    <div id="library-screen-view" className="space-y-6 pb-32 animate-fade-in relative">
      {/* Top Header Action Buttons */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="w-1.5 h-6 bg-green-500 rounded-full" />
          <h2 className="font-display text-2xl font-black text-white">Your Library</h2>
        </div>
        <div className="flex items-center gap-3">
          <button className="p-2 mr-1 rounded-full bg-slate-900 border border-white/5 hover:border-white/10 text-gray-300">
            <Search className="w-4 h-4" />
          </button>
          <button className="p-2 mr-1 rounded-full bg-slate-900 border border-white/5 hover:border-white/10 text-gray-300">
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Tag filters pills list */}
      <div className="flex gap-2.5">
        {["playlists", "artists", "albums"].map((filter) => (
          <button
            key={filter}
            onClick={() => setActiveFilter(filter)}
            className={`px-4 py-2 rounded-full text-xs font-bold tracking-wide transition capitalize select-none cursor-pointer ${
              activeFilter === filter
                ? "bg-green-500 text-black shadow-lg shadow-green-500/20"
                : "bg-slate-900 text-slate-300 hover:bg-slate-800"
            }`}
          >
            {filter}
          </button>
        ))}
      </div>

      {/* Sorting bar / Action triggers row */}
      <div className="flex items-center justify-between pt-1 select-none">
        <button className="flex items-center gap-2 text-xs text-gray-400 hover:text-white transition cursor-pointer">
          <ArrowUpDown className="w-3.5 h-3.5 text-green-500" />
          Recently Played
        </button>
        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center gap-1.5 text-xs font-bold text-green-400 hover:text-green-300 transition cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Create Playlist
        </button>
      </div>

      {/* Screen body depending on active pill */}
      {activeFilter === "playlists" ? (
        <div className="space-y-4">
          {/* Liked Songs Featured Banner Gradient container */}
          {likedSongsPlaylist && (
            <div
              onClick={() => onPlaylistSelect(likedSongsPlaylist)}
              className="p-5 rounded-2xl bg-gradient-to-br from-indigo-700 via-indigo-900 to-teal-500/80 hover:scale-[1.01] transition-all duration-300 cursor-pointer shadow-xl relative overflow-hidden group border border-white/10"
            >
              {/* Floating elements inside banner */}
              <div className="absolute right-6 top-1/2 -translate-y-1/2 p-3.5 rounded-full bg-white/10 text-white group-hover:scale-110 group-hover:bg-white/20 transition-all duration-300">
                <Heart className="w-8 h-8 fill-white stroke-white" />
              </div>

              {/* Sub-header content */}
              <div className="space-y-3 relative z-10 max-w-[80%]">
                <p className="text-[10px] font-mono tracking-widest text-indigo-200 uppercase font-semibold">
                  FEATURED PLAYLIST
                </p>
                <div>
                  <h3 className="font-display text-2xl font-black text-white hover:text-green-400 transition">
                    Liked Songs
                  </h3>
                  <p className="text-xs text-indigo-200 mt-1">
                    {likedSongsPlaylist.songCount || 342} songs saved
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Standard Playlists list view column */}
          <div className="space-y-2.5">
            {otherPlaylists.map((playlist) => (
              <div
                key={playlist.id}
                onClick={() => onPlaylistSelect(playlist)}
                className="p-2.5 rounded-xl border border-white/5 bg-gray-950/20 hover:bg-slate-900/60 hover:border-white/10 flex items-center gap-4 transition group cursor-pointer"
              >
                <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-slate-900 flex-shrink-0">
                  <img
                    src={playlist.coverUrl}
                    alt={playlist.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition"
                  />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center">
                    <Play className="w-4 h-4 text-emerald-400 fill-current" />
                  </div>
                </div>

                <div className="flex-grow min-w-0">
                  <h4 className="text-sm font-bold text-white truncate group-hover:text-green-400 transition">
                    {playlist.name}
                  </h4>
                  <p className="text-xs text-gray-400 truncate mt-0.5 font-sans">
                    Playlist • {playlist.createdBy}
                  </p>
                </div>

                <div className="flex-shrink-0 text-right pr-2">
                  <Music className="w-4 h-4 text-gray-600 group-hover:text-green-500 transition-all" />
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="py-12 text-center text-gray-500 font-sans text-sm border border-white/5 rounded-3xl bg-gray-950/20">
          No items found in {activeFilter}. Presets will auto-populate upon cloud connection.
        </div>
      )}

      {/* Floating Plus action button matching green trigger in screenshot */}
      <button
        onClick={() => setShowCreateModal(true)}
        className="fixed bottom-24 right-5 p-4 rounded-full bg-green-500 text-black hover:bg-green-400 transition-all shadow-lg glow-green hover:-translate-y-1 active:scale-95 cursor-pointer z-20"
        title="Create New Playlist"
      >
        <Plus className="w-6 h-6 stroke-[3]" />
      </button>

      {/* Create Playlist Modal overlay */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center p-6 z-50">
          <div className="w-full max-w-sm rounded-3xl glass-panel p-6 space-y-4 border border-white/10 shadow-2xl relative animate-scale-up">
            <button
              onClick={() => setShowCreateModal(false)}
              className="absolute right-4 top-4 p-2 rounded-full hover:bg-white/10 text-gray-400 hover:text-white transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2 mb-2 text-emerald-400">
              <Music className="w-5 h-5" />
              <h3 className="font-display font-black text-lg text-white">New Playlist</h3>
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-1">
                  Playlist Title
                </label>
                <input
                  type="text"
                  required
                  value={newPlaylistName}
                  onChange={(e) => setNewPlaylistName(e.target.value)}
                  placeholder="e.g. Synth Sunset Hits"
                  className="w-full h-11 px-3.9 rounded-lg bg-gray-900 border border-white/5 focus:border-green-500 text-white text-sm focus:outline-none transition"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-1">
                  Description (Optional)
                </label>
                <textarea
                  value={newPlaylistDesc}
                  onChange={(e) => setNewPlaylistDesc(e.target.value)}
                  placeholder="Write a custom description..."
                  rows={3}
                  className="w-full p-3.5 rounded-lg bg-gray-900 border border-white/5 focus:border-green-500 text-white text-sm focus:outline-none transition resize-none"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 h-11 rounded-full bg-white/10 hover:bg-white/15 text-white font-semibold text-sm transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 h-11 rounded-full bg-green-500 hover:bg-green-400 text-black font-extrabold text-sm shadow-md transition cursor-pointer"
                >
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
