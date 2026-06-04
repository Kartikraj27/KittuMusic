/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { Play, Pause, SkipForward, SkipBack, Heart, Laptop, Volume2, Maximize2, Minimize2, Sparkles, Music, Library, Download, CheckCircle, Loader2 } from "lucide-react";
import { Track } from "../types";

// Dynamic high-fidelity scrolling lyrics synchronized line-by-line to played seconds
const PRESET_LYRICS: Record<string, { time: number; text: string }[]> = {
  "t1": [
    { time: 0, text: "🎵 (Midnight City Synth Intro) 🎵" },
    { time: 5, text: "Waiting in a car..." },
    { time: 9, text: "Waiting for a ride in the dark..." },
    { time: 14, text: "The night city growls..." },
    { time: 18, text: "Look at the neon grids starting to glow..." },
    { time: 23, text: "The city is my church..." },
    { time: 28, text: "It wraps me in its warm embrace..." },
    { time: 33, text: "Midnight City, midnight lights..." },
    { time: 38, text: "🎵 (Awesome Saxophone Hook Solo!) 🎵" },
    { time: 55, text: "Just a touch, just a glance..." },
  ],
  "t2": [
    { time: 0, text: "🎵 (Starboy Beats - Ambient Intro) 🎵" },
    { time: 4, text: "I'm tryna put you in the worst mood, ah..." },
    { time: 8, text: "P1 cleaner than your church shoes, ah..." },
    { time: 12, text: "Milli point two just to hurt you, ah..." },
    { time: 16, text: "House so empty, need a centerpiece..." },
    { time: 20, text: "Twenty cars, start 'em up with no keys..." },
    { time: 24, text: "Look what you've done..." },
    { time: 28, text: "I'm a motherf***ing Starboy..." },
    { time: 35, text: "🎵 (Starboy Heavy Chorus Synth) 🎵" },
  ],
  "t3": [
    { time: 0, text: "🎵 (Synthwave Neon Sunrise Prelude) 🎵" },
    { time: 6, text: "Driving through the neon city grids..." },
    { time: 12, text: "Watching the artificial sunrise break..." },
    { time: 18, text: "Lost in the memories of what we had..." },
    { time: 24, text: "No more tears left, no more mistake..." },
    { time: 30, text: "Live for the midnight beams..." },
  ],
  default: [
    { time: 0, text: "🎵 (Instrumental Prelude Resonating) 🎵" },
    { time: 5, text: "Lost in the soundwaves, echoing through space..." },
    { time: 10, text: "Looking for a safe place, running in a race..." },
    { time: 15, text: "Can you feel the pulse? Can you feel the beat?" },
    { time: 20, text: "Dancing in the shadows on this empty street..." },
    { time: 26, text: "🎵 (Bridge Melodic Transition Solo) 🎵" },
    { time: 35, text: "This is premium music streaming at its finest..." },
  ]
};

interface MiniPlayerProps {
  activeTrack: Track | null;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onNextTrack: () => void;
  onPreviousTrack: () => void;
  volume: number;
  onVolumeChange: (vol: number) => void;
  likedSongIds: string[];
  onLikeToggle: (trackId: string) => void;
  downloadedTrackIds: string[];
  onDownloadToggle: (trackId: string) => void;
}

export const MiniPlayer: React.FC<MiniPlayerProps> = ({
  activeTrack,
  isPlaying,
  onTogglePlay,
  onNextTrack,
  onPreviousTrack,
  volume,
  onVolumeChange,
  likedSongIds,
  onLikeToggle,
  downloadedTrackIds,
  onDownloadToggle,
}) => {
  const [progressPercent, setProgressPercent] = useState(0);
  const [secondsElapsed, setSecondsElapsed] = useState(0);
  const [isFullPlayer, setIsFullPlayer] = useState(false);
  const [lyricsText, setLyricsText] = useState("");
  const [isLoadingLyrics, setIsLoadingLyrics] = useState(false);
  const [showSyncedLyrics, setShowSyncedLyrics] = useState(true);
  const [downloading, setDownloading] = useState(false);

  // Parse duration string like "3:50" or "4:03" into total seconds
  const parseDurationInSec = (durationStr: string): number => {
    if (!durationStr) return 180;
    const parts = durationStr.split(":");
    if (parts.length === 2) {
      return parseInt(parts[0]) * 60 + parseInt(parts[1]);
    }
    return 180;
  };

  const totalDurationSec = activeTrack ? parseDurationInSec(activeTrack.duration) : 180;

  // Simulate progress when playing
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isPlaying && activeTrack) {
      timer = setInterval(() => {
        setSecondsElapsed((prev) => {
          const next = prev + 1;
          if (next >= totalDurationSec) {
            setProgressPercent(100);
            return totalDurationSec;
          }
          setProgressPercent((next / totalDurationSec) * 100);
          return next;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isPlaying, activeTrack, totalDurationSec]);

  // Reset elapsed time when track shifts
  useEffect(() => {
    setSecondsElapsed(0);
    setProgressPercent(0);
    setLyricsText("");
  }, [activeTrack]);

  // Lazy load lyrics using the Gemini assistant server endpoint
  useEffect(() => {
    if (isFullPlayer && activeTrack && !lyricsText) {
      setIsLoadingLyrics(true);
      fetch("/api/lyrics", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: activeTrack.title, artist: activeTrack.artist }),
      })
        .then((res) => res.json())
        .then((data) => {
          if (data && data.lyrics) {
            setLyricsText(data.lyrics);
          }
        })
        .catch(() => {
          setLyricsText("Lyrics unavailable offline. Add Gemini API Key to synthesize.");
        })
        .finally(() => {
          setIsLoadingLyrics(false);
        });
    }
  }, [isFullPlayer, activeTrack, lyricsText]);

  if (!activeTrack) return null;

  // Format seconds to string time format e.g. 125 -> "2:05"
  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
  };

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const width = rect.width;
    const clickPercent = (clickX / width) * 100;
    const targetSeconds = Math.floor((clickPercent / 100) * totalDurationSec);
    setProgressPercent(clickPercent);
    setSecondsElapsed(targetSeconds);
    // Dispatch custom seek event to sync the underlying YouTube iframe player smoothly
    window.dispatchEvent(new CustomEvent("yt-seek", { detail: { seconds: targetSeconds } }));
  };

  return (
    <>
      {/* 1. COMPACT MINI PLAYER BAR FIXED IN BOTTOM MARGINS */}
      <div
        id="kittu-mini-player"
        className="fixed bottom-[74px] left-3 right-3 h-[68px] rounded-2xl glass-panel border border-white/10 p-2.5 flex flex-col justify-between select-none z-30 shadow-xl overflow-hidden hover:bg-slate-900/80 transition-all duration-300"
      >
        {/* Top/Back progress slider line */}
        <div
          onClick={handleProgressClick}
          className="absolute top-0 left-0 right-0 h-1 bg-white/10 cursor-pointer overflow-hidden group"
        >
          <div
            className="h-full bg-green-500 transition-all duration-1000 relative rounded-r"
            style={{ width: `${progressPercent}%` }}
          >
            {/* Glowing slide bullet */}
            <div className="absolute right-0 top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-white opacity-0 group-hover:opacity-100 shadow-lg" />
          </div>
        </div>

        {/* Player controls metadata content line */}
        <div className="flex items-center justify-between w-full h-full mt-1">
          {/* Metadata trigger click to expand full screen */}
          <div
            onClick={() => setIsFullPlayer(true)}
            className="flex items-center gap-3 min-w-0 flex-grow mr-4 cursor-pointer"
          >
            <div className="relative w-11 h-11 rounded-lg overflow-hidden bg-slate-950/80 border border-white/5 flex-shrink-0">
              <img
                src={activeTrack.coverUrl}
                alt={activeTrack.title}
                referrerPolicy="no-referrer"
                className={`w-full h-full object-cover ${isPlaying ? "animate-spin-slow" : ""}`}
              />
            </div>
            
            <div className="min-w-0">
              <h4 className="text-xs font-bold text-white truncate hover:text-green-400 transition">
                {activeTrack.title}
              </h4>
              <p className="text-[10px] text-gray-400 truncate mt-0.5 font-sans">
                {activeTrack.artist} {activeTrack.album ? `• ${activeTrack.album}` : ""}
              </p>
            </div>
          </div>

          {/* Action transport controls */}
          <div className="flex items-center gap-3.5 flex-shrink-0">
            <button className="p-1.5 text-gray-400 hover:text-white transition cursor-pointer">
              <Laptop className="w-4 h-4 text-slate-400" />
            </button>
            <button
              onClick={() => onLikeToggle(activeTrack.id)}
              className="p-1.5 transition cursor-pointer active:scale-90"
              title="Like Song"
            >
              <Heart
                className={`w-4.5 h-4.5 transition ${
                  likedSongIds.includes(activeTrack.id)
                    ? "fill-green-500 stroke-green-500 text-green-500"
                    : "text-slate-400 hover:text-white"
                }`}
              />
            </button>
            <button
              onClick={onTogglePlay}
              className="p-2.2 rounded-full bg-white text-black hover:bg-neutral-200 transition-all active:scale-95 cursor-pointer flex items-center justify-center shadow"
            >
              {isPlaying ? (
                <Pause className="w-4 h-4 fill-black" />
              ) : (
                <Play className="w-4 h-4 fill-black translate-x-0.5" />
              )}
            </button>
            <button
              onClick={() => setIsFullPlayer(true)}
              className="p-1.5 text-gray-400 hover:text-white transition cursor-pointer"
              title="Expand Player Overlay"
            >
              <Maximize2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* 2. OPTIONAL LUXURIOUS FULL-SCREEN SCREEN OVERLAY PLAYER */}
      {isFullPlayer && (
        <div className="fixed inset-0 bg-slate-950 z-50 overflow-y-auto p-6 flex flex-col justify-between animate-slide-up text-sans">
          {/* Header row metadata */}
          <div className="flex items-center justify-between">
            <button
              onClick={() => setIsFullPlayer(false)}
              className="p-2 rounded-full bg-white/5 hover:bg-white/10 text-white transition cursor-pointer"
              title="Minimize"
            >
              <Minimize2 className="w-5 h-5" />
            </button>
            
            <span className="text-xs font-mono font-bold tracking-widest text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/15 flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-emerald-400 animate-pulse" /> Live Player
            </span>

            {/* Like and Download toggles in header */}
            <div className="flex items-center gap-1">
              <button
                onClick={() => onLikeToggle(activeTrack.id)}
                className="p-2 transition text-green-500 hover:text-green-400 active:scale-90 cursor-pointer"
                title="Like Track"
              >
                <Heart
                  className={`w-5 h-5 transition ${
                    likedSongIds.includes(activeTrack.id)
                      ? "fill-green-500 stroke-green-500 text-green-500"
                      : "text-gray-400 hover:text-white"
                  }`}
                />
              </button>

              <button
                onClick={() => {
                  setDownloading(true);
                  setTimeout(() => {
                    onDownloadToggle(activeTrack.id);
                    setDownloading(false);
                  }, 1200);
                }}
                className="p-2 transition text-emerald-400 hover:text-emerald-350 active:scale-90 cursor-pointer"
                title="Download Track Offline"
              >
                {downloading ? (
                  <Loader2 className="w-5 h-5 animate-spin text-emerald-400" />
                ) : downloadedTrackIds.includes(activeTrack.id) ? (
                  <CheckCircle className="w-5 h-5 text-emerald-400" />
                ) : (
                  <Download className="w-5 h-5 text-gray-400 hover:text-white" />
                )}
              </button>
            </div>
          </div>

          {/* Album artwork view section */}
          <div className="my-4 max-w-sm mx-auto w-full flex flex-col items-center justify-center space-y-3">
            <div className={`w-52 h-52 md:w-60 md:h-60 aspect-square rounded-3xl overflow-hidden shadow-2xl relative group border border-white/10 bg-slate-900 ${isPlaying ? "glow-green border-green-500/30" : ""}`}>
              <img
                src={activeTrack.coverUrl}
                alt={activeTrack.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover scale-[1.01]"
              />
              {/* Dynamic equalizing mesh bouncing backdrop under lyrics */}
              {isPlaying && (
                <div className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-emerald-500/25 to-transparent flex items-end justify-center gap-1 px-4">
                  <span className="w-1 bg-emerald-400/90 rounded-t h-4 animate-pulse-slow" />
                  <span className="w-1 bg-emerald-400/90 rounded-t h-8 animate-bounce" />
                  <span className="w-1 bg-emerald-400/90 rounded-t h-12 animate-pulse" />
                  <span className="w-1 bg-emerald-400/90 rounded-t h-6 animate-bounce" />
                  <span className="w-1 bg-emerald-400/90 rounded-t h-10 animate-pulse-slow" />
                </div>
              )}
            </div>

            <div className="text-center w-full select-none">
              <h3 className="text-lg font-extrabold text-white truncate px-4">{activeTrack.title}</h3>
              <p className="text-xs text-gray-400 truncate mt-0.5">{activeTrack.artist}</p>
            </div>
          </div>

          {/* Dual-Tab Interactive Synced Lyrics display */}
          <div className="max-w-md mx-auto w-full p-4 rounded-2xl bg-slate-900/60 border border-white/5 space-y-3.5 flex flex-col min-h-[160px] max-h-[220px]">
            {/* Tabs selector */}
            <div className="flex gap-4 border-b border-white/5 pb-1 select-none">
              <button
                type="button"
                onClick={() => setShowSyncedLyrics(true)}
                className={`pb-1.5 text-xs font-extrabold tracking-wide transition cursor-pointer ${
                  showSyncedLyrics
                    ? "text-green-400 border-b-2 border-green-500"
                    : "text-gray-400 hover:text-white"
                }`}
              >
                Live Synced Lyrics
              </button>
              <button
                type="button"
                onClick={() => setShowSyncedLyrics(false)}
                className={`pb-1.5 text-xs font-extrabold tracking-wide transition cursor-pointer ${
                  !showSyncedLyrics
                    ? "text-indigo-400 border-b-2 border-indigo-505"
                    : "text-gray-400 hover:text-white"
                }`}
              >
                Gemini Deep Insight
              </button>
            </div>

            <div className="flex-grow overflow-y-auto no-scrollbar py-1">
              {showSyncedLyrics ? (
                <div className="space-y-2 text-center select-none py-1">
                  {(PRESET_LYRICS[activeTrack.id] || PRESET_LYRICS.default).map((line, idx) => {
                    const lineLines = PRESET_LYRICS[activeTrack.id] || PRESET_LYRICS.default;
                    const isCurrent = idx === lineLines.findIndex((l, i) => {
                      const nextL = lineLines[i + 1];
                      return secondsElapsed >= l.time && (!nextL || secondsElapsed < nextL.time);
                    });
                    return (
                      <div
                        key={idx}
                        className={`text-xs transition-all duration-300 ${
                          isCurrent
                            ? "text-green-400 font-extrabold scale-105 py-0.5 bg-green-500/5 rounded border border-green-500/10 shadow-sm"
                            : "text-gray-500 font-medium opacity-60"
                        }`}
                      >
                        {line.text}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center">
                  {isLoadingLyrics ? (
                    <div className="flex items-center justify-center gap-2 py-4">
                      <Music className="w-4 h-4 text-emerald-400 animate-bounce" />
                      <span className="text-[11px] text-gray-500 italic">Asking Gemini for song trivia and meaning...</span>
                    </div>
                  ) : (
                    <pre className="text-xs text-gray-300 font-sans leading-relaxed whitespace-pre-wrap max-h-32 overflow-y-auto text-center no-scrollbar italic">
                      {lyricsText || `"${activeTrack.title}" is a premium track. Enjoy high-fidelity 32k stream decoding on Kittu Music App.`}
                    </pre>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Controls, sliders, transport loops */}
          <div className="max-w-md mx-auto w-full space-y-4">
            {/* Custom slider and timings line */}
            <div className="space-y-1.5 font-sans">
              <div
                onClick={handleProgressClick}
                className="h-1.5 rounded-full bg-white/10 cursor-pointer overflow-hidden group relative"
              >
                <div
                  className="h-full bg-green-500 transition-all duration-1000 relative rounded-r animate-pulse-slow"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
              <div className="flex justify-between text-[11px] font-mono text-gray-500 select-none px-0.5">
                <span>{formatTime(secondsElapsed)}</span>
                <span>{activeTrack.duration}</span>
              </div>
            </div>

            {/* Transport controls row */}
            <div className="flex items-center justify-center gap-8 py-1">
              <button
                onClick={onPreviousTrack}
                className="p-3 text-gray-450 hover:text-white hover:scale-105 active:scale-95 transition cursor-pointer"
                title="Previous Track"
              >
                <SkipBack className="w-5.5 h-5.5 fill-current" />
              </button>

              <button
                onClick={onTogglePlay}
                className="p-4 rounded-full bg-white hover:bg-neutral-200 text-black shadow-lg shadow-white/5 hover:scale-105 active:scale-95 transition cursor-pointer flex items-center justify-center"
              >
                {isPlaying ? (
                  <Pause className="w-6 h-6 fill-black text-black" />
                ) : (
                  <Play className="w-6 h-6 fill-black text-black translate-x-0.5" />
                )}
              </button>

              <button
                onClick={onNextTrack}
                className="p-3 text-gray-450 hover:text-white hover:scale-105 active:scale-95 transition cursor-pointer"
                title="Next Track"
              >
                <SkipForward className="w-5.5 h-5.5 fill-current" />
              </button>
            </div>

            {/* Volume control slider row */}
            <div className="flex items-center gap-2.5 px-4 py-0.5 select-none font-sans">
              <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
              <input
                type="range"
                min="0"
                max="100"
                value={volume}
                onChange={(e) => onVolumeChange(parseInt(e.target.value))}
                className="w-full h-1 bg-white/10 hover:bg-white/20 rounded-lg appearance-none cursor-pointer accent-emerald-500"
              />
              <span className="text-[10px] font-mono text-gray-500 w-5 text-right">{volume}%</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
