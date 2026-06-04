/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from "react";
import { User, Track, Playlist } from "./types";
import { PRESET_COVERS, PRESET_PLAYLISTS, PRESET_TRACKS } from "./presetData";
import { LoginScreen } from "./components/screens/LoginScreen";
import { HomeScreen } from "./components/screens/HomeScreen";
import { SearchScreen } from "./components/screens/SearchScreen";
import { LibraryScreen } from "./components/screens/LibraryScreen";
import { PlaylistDetailScreen } from "./components/screens/PlaylistDetailScreen";
import { ProfileScreen } from "./components/screens/ProfileScreen";
import { MiniPlayer } from "./components/MiniPlayer";
import { Navbar } from "./components/Navbar";
import { YoutubePlayer } from "./components/YoutubePlayer";

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [activeScreen, setActiveScreen] = useState<string>("home");
  const [activeTrack, setActiveTrack] = useState<Track | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [activePlaylist, setActivePlaylist] = useState<Playlist | null>(null);
  const [volume, setVolume] = useState<number>(80);
  const [playlists, setPlaylists] = useState<Playlist[]>(PRESET_PLAYLISTS);
  const [catalogTracks, setCatalogTracks] = useState<Track[]>(PRESET_TRACKS);

  // High-fidelity mobile feature states
  const [likedSongIds, setLikedSongIds] = useState<string[]>(["t3", "t4", "t5", "t6"]); // Prepopulated
  const [recentlyPlayedTracks, setRecentlyPlayedTracks] = useState<Track[]>(PRESET_TRACKS.slice(0, 3));
  const [downloadedTrackIds, setDownloadedTrackIds] = useState<string[]>(["t1", "t3"]);
  const [isAmoledMode, setIsAmoledMode] = useState<boolean>(true); // Defaults to gorgeous high-fidelity AMOLED Black

  // Initialize a default track for immediate playback availability in the player bar
  useEffect(() => {
    if (catalogTracks.length > 0) {
      setActiveTrack(catalogTracks[0]);
    }
  }, [catalogTracks]);

  // Sync the 'Liked Songs' playlist dynamically when likedSongIds or catalogTracks changes
  useEffect(() => {
    setPlaylists((prevPlaylists) => {
      return prevPlaylists.map((p) => {
        if (p.id === "liked") {
          const songs = catalogTracks.filter((t) => likedSongIds.includes(t.id));
          return {
            ...p,
            songs,
            songCount: songs.length,
          };
        }
        return p;
      });
    });
  }, [likedSongIds, catalogTracks]);

  // Fetch presets dynamically from express server upon launch & handle JWT session automatic restoration
  const handleRefreshCatalog = () => {
    fetch("/api/presets")
      .then((res) => res.json())
      .then((data) => {
        if (data && data.playlists) {
          setPlaylists(data.playlists);
        }
        if (data && data.tracks) {
          setCatalogTracks(data.tracks);
        }
      })
      .catch((err) => {
        console.warn("Express server presets not found or starting offline. Using preset data fallback.", err);
      });
  };

  useEffect(() => {
    // 1. Fetch presets
    handleRefreshCatalog();

    // 2. JWT Automatic Session Login restoration
    const savedToken = localStorage.getItem("kittu_auth_token");
    if (savedToken) {
      fetch("/api/auth/me", {
        headers: {
          "Authorization": `Bearer ${savedToken}`,
        },
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.success && data.user) {
            setUser({
              username: data.user.username,
              isPremium: data.user.isPremium,
              likedSongsCount: data.user.likedSongsCount,
              mobile: data.user.mobile,
              mongodbId: data.user._id,
            });
            console.log("Successfully restored secure session via MongoDB JWT secret key decoding.");
          } else {
            localStorage.removeItem("kittu_auth_token");
          }
        })
        .catch((err) => {
          console.warn("Session validation connection issue. Re-verifying during next lifecycle.", err);
        });
    }
  }, []);

  // Set active track, tag recently played, and toggle play state
  const handleTrackPlay = (track: Track) => {
    setActiveTrack(track);
    setIsPlaying(true);

    // Dynamic 'Recently Played' tracking: move current song to the prefix
    setRecentlyPlayedTracks((prev) => {
      const filtered = prev.filter((t) => t.id !== track.id);
      return [track, ...filtered].slice(0, 8); // Display top 8 recently played items
    });
  };

  const handleTogglePlay = () => {
    setIsPlaying(!isPlaying);
  };

  const handleToggleLike = (trackId: string) => {
    setLikedSongIds((prev) => {
      if (prev.includes(trackId)) {
        return prev.filter((id) => id !== trackId);
      } else {
        return [...prev, trackId];
      }
    });
  };

  const handleToggleDownload = (trackId: string) => {
    setDownloadedTrackIds((prev) => {
      if (prev.includes(trackId)) {
        return prev.filter((id) => id !== trackId);
      } else {
        return [...prev, trackId];
      }
    });
  };

  // Skip forward to next track in queue
  const handleNextTrack = () => {
    if (!activeTrack) return;
    
    // Check if playing from active playlist or general preset list
    const playlistSongs = activePlaylist ? activePlaylist.songs : catalogTracks;
    if (playlistSongs.length === 0) return;

    const currentIndex = playlistSongs.findIndex((s) => s.youtubeId === activeTrack.youtubeId);
    let nextIndex = currentIndex + 1;
    if (nextIndex >= playlistSongs.length) {
      nextIndex = 0; // wrap around
    }
    setActiveTrack(playlistSongs[nextIndex]);
    setIsPlaying(true);
  };

  // Back to previous track in queue
  const handlePreviousTrack = () => {
    if (!activeTrack) return;

    const playlistSongs = activePlaylist ? activePlaylist.songs : catalogTracks;
    if (playlistSongs.length === 0) return;

    const currentIndex = playlistSongs.findIndex((s) => s.youtubeId === activeTrack.youtubeId);
    let prevIndex = currentIndex - 1;
    if (prevIndex < 0) {
      prevIndex = playlistSongs.length - 1; // wrap around
    }
    setActiveTrack(playlistSongs[prevIndex]);
    setIsPlaying(true);
  };

  const handlePlaylistSelect = (playlist: Playlist) => {
    setActivePlaylist(playlist);
  };

  const handleCreatePlaylist = (name: string, desc: string) => {
    const newPlaylist: Playlist = {
      id: `custom_${Date.now()}`,
      name: name,
      description: desc,
      coverUrl: "linear-gradient(135deg, #10b981 0%, #047857 100%)", // Emerald green cover for custom playlist
      createdBy: user?.username || "You",
      songCount: 0,
      songs: [],
    };
    setPlaylists([...playlists, newPlaylist]);
  };

  const handleShufflePlaylist = (shuffledTracks: Track[]) => {
    if (activePlaylist) {
      // Re-orient current playlist tracks
      setActivePlaylist({
        ...activePlaylist,
        songs: shuffledTracks,
      });
    }
  };

  const handleLoginSuccess = (loggedInUser: User, token?: string) => {
    setUser(loggedInUser);
    if (token) {
      localStorage.setItem("kittu_auth_token", token);
    }
    setActiveScreen("home");
  };

  const handleLogout = () => {
    setUser(null);
    setIsPlaying(false);
    setActivePlaylist(null);
    localStorage.removeItem("kittu_auth_token");
  };

  // Render individual screens depending on activeState
  const renderScreen = () => {
    if (activePlaylist) {
      return (
        <PlaylistDetailScreen
          playlist={activePlaylist}
          onBack={() => setActivePlaylist(null)}
          onTrackPlay={handleTrackPlay}
          activeTrack={activeTrack}
          isPlaying={isPlaying}
          onTogglePlay={handleTogglePlay}
          onShufflePlaylist={handleShufflePlaylist}
          likedSongIds={likedSongIds}
          onLikeToggle={handleToggleLike}
          downloadedTrackIds={downloadedTrackIds}
          onDownloadToggle={handleToggleDownload}
        />
      );
    }

    switch (activeScreen) {
      case "home":
        return (
          <HomeScreen
            user={user}
            onPlaylistSelect={handlePlaylistSelect}
            onTrackPlay={handleTrackPlay}
            onNavigationChange={setActiveScreen}
            onSettingsClick={() => setActiveScreen("profile")}
            recentlyPlayedTracks={recentlyPlayedTracks}
          />
        );
      case "search":
        return (
          <SearchScreen
            onTrackPlay={handleTrackPlay}
            activeTrack={activeTrack}
            likedSongIds={likedSongIds}
            onLikeToggle={handleToggleLike}
          />
        );
      case "library":
        return (
          <LibraryScreen
            playlists={playlists}
            onPlaylistSelect={handlePlaylistSelect}
            onCreatePlaylist={handleCreatePlaylist}
          />
        );
      case "profile":
        return (
          <ProfileScreen
            user={user}
            onLogout={handleLogout}
            isAmoledMode={isAmoledMode}
            onToggleAmoled={() => setIsAmoledMode(!isAmoledMode)}
            onRefreshCatalog={handleRefreshCatalog}
          />
        );
      default:
        return (
          <HomeScreen
            user={user}
            onPlaylistSelect={handlePlaylistSelect}
            onTrackPlay={handleTrackPlay}
            onNavigationChange={setActiveScreen}
            onSettingsClick={() => setActiveScreen("profile")}
            recentlyPlayedTracks={recentlyPlayedTracks}
          />
        );
    }
  };

  const themeClass = isAmoledMode ? "bg-black" : "bg-slate-950";
  const mobileContainerTheme = isAmoledMode ? "bg-[#04060b] border-neutral-900" : "bg-[#0b0f19] border-white/5";

  return (
    <div className={`min-h-screen ${themeClass} flex justify-center text-sans antialiased text-slate-100 overflow-x-hidden selection:bg-green-500 selection:text-black transition-colors duration-500`}>
      {/* Absolute bounding box mimicking a sleek premium mobile application layout */}
      <div className={`w-full max-w-md ${mobileContainerTheme} min-h-screen relative flex flex-col justify-between shadow-2xl border-x pb-safe transition-all duration-500`}>
        
        {/* Active main Screen scroll panel */}
        <div className="flex-grow overflow-y-auto px-5 pt-6 pb-48 no-scrollbar scroll-smooth">
          {!user ? (
            <LoginScreen onLoginSuccess={handleLoginSuccess} />
          ) : (
            renderScreen()
          )}
        </div>

        {/* Global Floating Player element sitting above navigation toggles */}
        {user && activeTrack && (
          <YoutubePlayer
            track={activeTrack}
            isPlaying={isPlaying}
            volume={volume}
            onTrackEnded={handleNextTrack}
          />
        )}

        {/* Mini player controllers */}
        {user && activeTrack && (
          <MiniPlayer
            activeTrack={activeTrack}
            isPlaying={isPlaying}
            onTogglePlay={handleTogglePlay}
            onNextTrack={handleNextTrack}
            onPreviousTrack={handlePreviousTrack}
            volume={volume}
            onVolumeChange={setVolume}
            likedSongIds={likedSongIds}
            onLikeToggle={handleToggleLike}
            downloadedTrackIds={downloadedTrackIds}
            onDownloadToggle={handleToggleDownload}
          />
        )}

        {/* Bottom Navigation Dock layout */}
        {user && (
          <Navbar
            activeScreen={activePlaylist ? "library" : activeScreen}
            onScreenChange={(screen) => {
              setActivePlaylist(null); // Close active playlist details first
              setActiveScreen(screen);
            }}
          />
        )}
      </div>
    </div>
  );
}
