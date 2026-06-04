/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { ArrowLeft, Play, Pause, Shuffle, Download, Search, ListFilter, Heart, MoreVertical, Music, Disc, Loader2, CheckCircle } from "lucide-react";
import { Playlist, Track } from "../../types";

interface PlaylistDetailScreenProps {
  playlist: Playlist;
  onBack: () => void;
  onTrackPlay: (track: Track) => void;
  activeTrack: Track | null;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onShufflePlaylist: (tracks: Track[]) => void;
  likedSongIds: string[];
  onLikeToggle: (trackId: string) => void;
  downloadedTrackIds: string[];
  onDownloadToggle: (trackId: string) => void;
}

export const PlaylistDetailScreen: React.FC<PlaylistDetailScreenProps> = ({
  playlist,
  onBack,
  onTrackPlay,
  activeTrack,
  isPlaying,
  onTogglePlay,
  onShufflePlaylist,
  likedSongIds,
  onLikeToggle,
  downloadedTrackIds,
  onDownloadToggle,
}) => {
  const [downloading, setDownloading] = useState(false);
  const [shuffleOn, setShuffleOn] = useState(false);

  const handleShuffleToggle = () => {
    setShuffleOn(!shuffleOn);
    if (!shuffleOn && playlist.songs.length > 0) {
      // Shuffle tracks list copy
      const shuffled = [...playlist.songs].sort(() => Math.random() - 0.5);
      onShufflePlaylist(shuffled);
    } else {
      onShufflePlaylist(playlist.songs);
    }
  };

  const isPlaylistAllDownloaded = playlist.songs.every((s) => downloadedTrackIds.includes(s.id));

  const handleDownloadToggle = () => {
    if (isPlaylistAllDownloaded) {
      // Remove all playlist tracks from downloaded
      playlist.songs.forEach((s) => {
        if (downloadedTrackIds.includes(s.id)) {
          onDownloadToggle(s.id);
        }
      });
    } else {
      setDownloading(true);
      setTimeout(() => {
        playlist.songs.forEach((s) => {
          if (!downloadedTrackIds.includes(s.id)) {
            onDownloadToggle(s.id);
          }
        });
        setDownloading(false);
      }, 1500); // 1.5 seconds simulated quick download progress
    }
  };

  const isCurrentPlaylistPlaying = activeTrack && playlist.songs.some((s) => s.id === activeTrack.id);

  return (
    <div id="playlist-detail-screen" className="space-y-6 pb-32 animate-fade-in">
      {/* Back button and title bar */}
      <div className="flex items-center gap-3">
        <button
          onClick={onBack}
          className="p-2 -ml-1 rounded-full bg-slate-900 border border-white/5 hover:border-white/10 text-gray-300 hover:text-white transition cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <span className="text-xs font-mono tracking-wider font-semibold text-gray-500 uppercase">
          Back to Library
        </span>
      </div>

      {/* Hero Banner header containing artwork and metadata details */}
      <div className="flex flex-col md:flex-row gap-6 items-center">
        {/* Banner Cover Artwork */}
        <div
          className={`w-48 aspect-square rounded-2xl md:w-56 shadow-2xl relative overflow-hidden flex-shrink-0 flex items-center justify-center border border-white/10`}
          style={{ background: playlist.coverUrl.startsWith("linear") ? playlist.coverUrl : "none" }}
        >
          {!playlist.coverUrl.startsWith("linear") ? (
            <img
              src={playlist.coverUrl}
              alt={playlist.name}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          ) : (
            /* Styled dynamic glowing visualizer lines as shown in screenshot cover */
            <div className="flex items-end justify-center gap-1.5 h-1/2 w-full px-8 select-none">
              <span className="w-1.5 bg-emerald-400 rounded-full h-1/3 animate-pulse-slow" />
              <span className="w-1.5 bg-emerald-400 rounded-full h-3/4 animate-pulse" />
              <span className="w-1.5 bg-emerald-400 rounded-full h-full animate-bounce" />
              <span className="w-1.5 bg-emerald-400 rounded-full h-1/2 animate-pulse-slow" />
              <span className="w-1.5 bg-emerald-400 rounded-full h-2/3 animate-pulse" />
            </div>
          )}
        </div>

        {/* Playlist titles & information */}
        <div className="flex-grow text-center md:text-left space-y-2 select-none">
          <p className="text-[10px] tracking-widest text-emerald-400 font-mono font-bold uppercase">
            PLAYLIST
          </p>
          <h2 className="font-display text-3xl font-black text-white md:text-4xl leading-none">
            {playlist.name}
          </h2>

          <div className="flex flex-wrap items-center justify-center md:justify-start gap-2.5 text-xs text-gray-400 font-sans pt-1">
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 font-semibold border border-emerald-500/10 flex items-center gap-1">
              <Disc className="w-3 h-3 text-emerald-400 animate-spin-slow" /> {playlist.createdBy}
            </span>
            <span className="text-gray-600 font-bold">•</span>
            <span>
              {playlist.songs.length} songs, ~14 mins
            </span>
          </div>

          <p className="text-xs text-gray-500 max-w-sm mt-1">
            {playlist.description || "A curated playlist for the finest listening experiences."}
          </p>
        </div>
      </div>

      {/* Playlist Actions bar (Giant Play, Shuffle, Download etc) */}
      <div className="flex items-center justify-between pb-2 border-b border-white/5 select-none">
        <div className="flex items-center gap-4">
          {/* Giant circle Play/Pause */}
          <button
            onClick={() => {
              if (playlist.songs.length > 0) {
                if (isCurrentPlaylistPlaying) {
                  onTogglePlay();
                } else {
                  onTrackPlay(playlist.songs[0]);
                }
              }
            }}
            className="p-4 rounded-full bg-green-500 hover:bg-green-400 text-black shadow-lg shadow-green-500/20 active:scale-95 transition hover:scale-105 cursor-pointer flex items-center justify-center"
          >
            {isCurrentPlaylistPlaying && isPlaying ? (
              <Pause className="w-6 h-6 fill-black" />
            ) : (
              <Play className="w-6 h-6 fill-black translate-x-0.5" />
            )}
          </button>

          {/* Shuffle Toggle */}
          <button
            onClick={handleShuffleToggle}
            className={`p-2 rounded-full border transition cursor-pointer ${
              shuffleOn
                ? "text-green-500 bg-green-500/10 border-green-500/30"
                : "text-gray-400 hover:text-white border-transparent"
            }`}
            title="Shuffle Playlist"
          >
            <Shuffle className="w-5 h-5" />
          </button>

          {/* Download toggle */}
          <button
            onClick={handleDownloadToggle}
            className={`p-2 rounded-full border transition cursor-pointer flex items-center justify-center ${
              isPlaylistAllDownloaded
                ? "text-emerald-400 bg-emerald-500/10 border-emerald-500/30"
                : "text-gray-400 hover:text-white border-transparent"
            }`}
            title="Download Offline"
          >
            {downloading ? (
              <Loader2 className="w-5 h-5 animate-spin text-emerald-400" />
            ) : isPlaylistAllDownloaded ? (
              <CheckCircle className="w-5 h-5 text-emerald-400 animate-scale-up" />
            ) : (
              <Download className="w-5 h-5" />
            )}
          </button>
        </div>

        {/* Filter on right side */}
        <div className="flex gap-2">
          <button className="p-2 text-gray-400 hover:text-white transition">
            <Search className="w-4 h-4" />
          </button>
          <button className="p-2 text-gray-400 hover:text-white transition">
            <ListFilter className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Songs list table */}
      <div className="space-y-1.5">
        {playlist.songs.map((track, index) => {
          const isActive = activeTrack?.id === track.id;
          return (
            <div
              key={track.id}
              onClick={() => onTrackPlay(track)}
              className={`p-3 rounded-xl border flex items-center gap-4 group transition cursor-pointer ${
                isActive
                  ? "bg-slate-900 border-green-500/40"
                  : "bg-transparent border-transparent hover:bg-slate-900/40 hover:border-white/5"
              }`}
            >
              {/* Row index or mini visualization if playing */}
              <div className="w-5 text-xs text-center font-mono font-bold text-gray-500 group-hover:text-amber-400 transition">
                {isActive && isPlaying ? (
                  /* Audio equalizer mini bouncing nodes */
                  <div className="flex items-end justify-center gap-1 h-3.5 w-3.5 mx-auto">
                    <span className="w-0.5 bg-green-500 rounded-sm h-1 animate-pulse-slow" />
                    <span className="w-0.5 bg-green-500 rounded-sm h-3.5 animate-pulse" />
                    <span className="w-0.5 bg-green-500 rounded-sm h-2 animate-bounce" />
                  </div>
                ) : (
                  index + 1
                )}
              </div>

              {/* Cover Art Miniature */}
              <img
                src={track.coverUrl}
                alt={track.title}
                referrerPolicy="no-referrer"
                className="w-10 h-10 rounded-lg object-cover bg-slate-900 flex-shrink-0"
              />

              {/* Title & Artist names */}
              <div className="flex-grow min-w-0">
                <h4
                  className={`text-sm font-bold truncate transition leading-tight ${
                    isActive ? "text-green-400" : "text-white group-hover:text-green-400"
                  }`}
                >
                  {track.title}
                </h4>
                <p className="text-xs text-gray-500 truncate mt-0.5 font-sans">
                  {track.artist} {track.album ? `• ${track.album}` : ""}
                </p>
              </div>

              {/* Icons / Controls on right */}
              <div className="flex items-center gap-1.5 flex-shrink-0">
                {/* Heart icon */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onLikeToggle(track.id);
                  }}
                  className="p-1.5 transition active:scale-90 cursor-pointer text-green-500 hover:text-green-400"
                  title="Like Song"
                >
                  <Heart
                    className={`w-4 h-4 transition ${
                      likedSongIds.includes(track.id)
                        ? "fill-green-500 stroke-green-500"
                        : "text-gray-500 hover:text-white"
                    }`}
                  />
                </button>

                {/* Download indicator */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDownloadToggle(track.id);
                  }}
                  className="p-1.5 transition active:scale-90 cursor-pointer text-emerald-550 hover:text-emerald-450"
                  title="Offline Download Setting"
                >
                  {downloadedTrackIds.includes(track.id) ? (
                    <CheckCircle className="w-4 h-4 text-emerald-400 fill-emerald-500/10" />
                  ) : (
                    <Download className="w-4 h-4 text-gray-500 hover:text-white" />
                  )}
                </button>
                
                {/* More options ellipsis */}
                <button
                  type="button"
                  className="p-1.5 text-gray-500 hover:text-white transition opacity-0 group-hover:opacity-100"
                >
                  <MoreVertical className="w-4 h-4" />
                </button>

                {/* Duration indicator */}
                <span className="text-xs font-mono text-gray-500 group-hover:text-gray-400 transition pr-1">
                  {track.duration}
                </span>
              </div>
            </div>
          );
        })}

        {playlist.songs.length === 0 && (
          <div className="py-16 text-center text-gray-500 font-sans text-sm border border-dashed border-white/10 rounded-2xl">
            This playlist has no songs yet. Go to Search to find and add songs!
          </div>
        )}
      </div>
    </div>
  );
};
