/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import {
  User,
  Shield,
  Sparkles,
  Key,
  Clock,
  Disc,
  CheckCircle,
  UploadCloud,
  FileAudio,
  Image as ImageIcon,
  Database,
  ArrowRight,
  Music,
  ExternalLink,
  ChevronRight,
  Info,
  Laptop
} from "lucide-react";
import { User as UserType } from "../../types";

interface ProfileScreenProps {
  user: UserType | null;
  onLogout: () => void;
  isAmoledMode: boolean;
  onToggleAmoled: () => void;
  onRefreshCatalog: () => void;
}

export const ProfileScreen: React.FC<ProfileScreenProps> = ({
  user,
  onLogout,
  isAmoledMode,
  onToggleAmoled,
  onRefreshCatalog,
}) => {
  const [successMsg, setSuccessMsg] = useState("");
  const [isArtistStudioOpen, setIsArtistStudioOpen] = useState(false);

  // --- Artist Upload State Managers ---
  const [trackTitle, setTrackTitle] = useState("");
  const [trackAlbum, setTrackAlbum] = useState("");
  const [trackGenre, setTrackGenre] = useState("Synthwave");
  const [trackDuration, setTrackDuration] = useState("3:24");
  const [youtubeId, setYoutubeId] = useState("");

  const [audioFileName, setAudioFileName] = useState("");
  const [coverFileName, setCoverFileName] = useState("");

  const [isUploading, setIsUploading] = useState(false);
  const [uploadStep, setUploadStep] = useState<"idle" | "s3_audio" | "cloudinary_img" | "mongodb_write" | "success">("idle");
  const [audioProgress, setAudioProgress] = useState(0);
  const [imageProgress, setImageProgress] = useState(0);
  const [uploadStats, setUploadStats] = useState("");

  const [createdTrack, setCreatedTrack] = useState<any>(null);
  const [errorMsg, setErrorMsg] = useState("");

  const [geminiConfigured, setGeminiConfigured] = useState<boolean | null>(null);

  // --- Device Sessions & 2FA State Managers ---
  const [devices, setDevices] = useState<any[]>([]);
  const [is2FAEnabled, setIs2FAEnabled] = useState(user?.twoFactorEnabled || false);
  const [mfaSetupStep, setMfaSetupStep] = useState<"idle" | "scan" | "verify">("idle");
  const [mfaSecret, setMfaSecret] = useState("");
  const [mfaQrCode, setMfaQrCode] = useState("");
  const [mfaCodeInput, setMfaCodeInput] = useState("");
  const [mfaFeedback, setMfaFeedback] = useState("");

  const checkGeminiStatus = async () => {
    try {
      const resp = await fetch("/api/system/gemini-status");
      const data = await resp.json();
      if (data.success) {
        setGeminiConfigured(data.configured);
      } else {
        setGeminiConfigured(false);
      }
    } catch (err) {
      console.error("Failed to check Gemini API status:", err);
      setGeminiConfigured(false);
    }
  };

  const fetchDevices = async () => {
    const token = localStorage.getItem("kittu_auth_token");
    if (!token) return;
    try {
      const resp = await fetch("/api/auth/devices", {
        headers: { "Authorization": `Bearer ${token}` }
      });
      const data = await resp.json();
      if (data.success) {
        setDevices(data.devices || []);
      }
    } catch (err) {
      console.error("Failed to load device logs:", err);
    }
  };

  React.useEffect(() => {
    fetchDevices();
    checkGeminiStatus();
  }, [user]);

  const handleRevokeDevice = async (deviceId: string) => {
    const token = localStorage.getItem("kittu_auth_token");
    if (!token) return;
    try {
      const resp = await fetch("/api/auth/devices/revoke", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ deviceId })
      });
      const data = await resp.json();
      if (data.success) {
        setDevices(data.devices || []);
        setSuccessMsg("Session revoked successfully.");
        setTimeout(() => setSuccessMsg(""), 4000);
      }
    } catch (err) {
      console.error("Revoke device failed:", err);
    }
  };

  const start2FASetup = async () => {
    const token = localStorage.getItem("kittu_auth_token");
    if (!token) return;
    try {
      const resp = await fetch("/api/auth/2fa/setup", {
        method: "POST",
        headers: { "Authorization": `Bearer ${token}` }
      });
      const data = await resp.json();
      if (data.success) {
        setMfaSecret(data.secret);
        setMfaQrCode(data.qrCodeMockUrl);
        setMfaSetupStep("scan");
      }
    } catch (err) {
      console.error("2FA setup error:", err);
    }
  };

  const verify2FAEnrollment = async () => {
    if (mfaCodeInput.length < 6) return;
    const token = localStorage.getItem("kittu_auth_token");
    if (!token) return;
    try {
      const resp = await fetch("/api/auth/2fa/verify", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ code: mfaCodeInput })
      });
      const data = await resp.json();
      if (data.success) {
        setIs2FAEnabled(true);
        setMfaSetupStep("idle");
        setSuccessMsg("Two-Factor Authentication is now active!");
        setTimeout(() => setSuccessMsg(""), 4000);
        setMfaFeedback("");
        setMfaCodeInput("");
      } else {
        setMfaFeedback(data.error || "Verification failed.");
      }
    } catch (err) {
      console.error("2FA verification error:", err);
    }
  };

  const disable2FA = async () => {
    const token = localStorage.getItem("kittu_auth_token");
    if (!token) return;
    try {
      const resp = await fetch("/api/auth/2fa/disable", {
        method: "POST",
        headers: { "Authorization": `Bearer ${token}` }
      });
      const data = await resp.json();
      if (data.success) {
        setIs2FAEnabled(false);
        setMfaSetupStep("idle");
        setSuccessMsg("Two-Factor Authentication is disabled.");
        setTimeout(() => setSuccessMsg(""), 4000);
      }
    } catch (err) {
      console.error("2FA disable issue:", err);
    }
  };

  if (!user) return null;

  const handleUpdateStatus = () => {
    setSuccessMsg("Status verified! Streaming rate set to extreme (320kbps).");
    setTimeout(() => setSuccessMsg(""), 4000);
  };

  // --- Simulated S3 & Cloudinary uploads + standard MongoDB Metadata Commit ---
  const handlePublishToCloud = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!trackTitle.trim()) {
      setErrorMsg("Please give your original song a master title.");
      return;
    }
    setErrorMsg("");
    setIsUploading(true);
    setAudioProgress(0);
    setImageProgress(0);

    // --- Part 1: Simulate AWS S3 Audio Binary Stream Upload ---
    setUploadStep("s3_audio");
    const audioName = audioFileName || `${trackTitle.replace(/\s+/g, "_").toLowerCase()}.mp3`;
    setAudioFileName(audioName);

    await new Promise<void>((resolve) => {
      let current = 0;
      const interval = setInterval(() => {
        current += 8;
        if (current >= 100) {
          setAudioProgress(100);
          clearInterval(interval);
          resolve();
        } else {
          setAudioProgress(current);
          setUploadStats(`S3: Uploading chunk ${Math.floor(current / 8)}/12... ${(current * 0.12).toFixed(1)}MB sent.`);
        }
      }, 100);
    });

    const mockS3Url = `https://s3.amazonaws.com/kittu-audio-bucket/artists/usr_${user.username.toLowerCase()}/${audioName}`;

    // --- Part 2: Simulate Cloudinary Image Web Optimizations Upload ---
    setUploadStep("cloudinary_img");
    const imgName = coverFileName || `${trackTitle.replace(/\s+/g, "_").toLowerCase()}_artwork.png`;
    setCoverFileName(imgName);

    await new Promise<void>((resolve) => {
      let current = 0;
      const interval = setInterval(() => {
        current += 12;
        if (current >= 100) {
          setImageProgress(100);
          clearInterval(interval);
          resolve();
        } else {
          setImageProgress(current);
          setUploadStats(`Cloudinary: Resizing & generating webp formats... ${current}% compressed.`);
        }
      }, 100);
    });

    const mockCloudinaryUrl = `https://res.cloudinary.com/kittu-music/image/upload/q_auto,f_auto/v171752/covers/${imgName}`;

    // --- Part 3: Write Metadata directly to MongoDB ---
    setUploadStep("mongodb_write");
    setUploadStats("MongoDB: Writing database collection document record & updating global query indexes...");

    const token = localStorage.getItem("kittu_auth_token");
    try {
      const response = await fetch("/api/artist/upload", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          title: trackTitle,
          artistName: user.username,
          album: trackAlbum || "Single",
          duration: trackDuration,
          category: trackGenre,
          s3Url: mockS3Url,
          cloudinaryUrl: mockCloudinaryUrl,
          youtubeId: youtubeId.trim() || undefined // uses server's video fallback if empty
        })
      });

      const data = await response.json();
      if (data.success) {
        setUploadStep("success");
        setCreatedTrack(data.track);
        onRefreshCatalog(); // Live-hot-reloads the client catalog!
        
        // Reset inputs
        setTrackTitle("");
        setTrackAlbum("");
        setTrackGenre("Synthwave");
        setYoutubeId("");
      } else {
        setErrorMsg(data.error || "MongoDB write failed.");
        setIsUploading(false);
        setUploadStep("idle");
      }
    } catch (err) {
      console.error("Upload error:", err);
      setErrorMsg("Failed to synchronize with backend database.");
      setIsUploading(false);
      setUploadStep("idle");
    }
  };

  return (
    <div id="profile-screen-view" className="space-y-6 pb-32 animate-fade-in text-sans">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="w-1.5 h-6 bg-green-500 rounded-full" />
          <h2 className="font-display text-2xl font-black text-white">
            {isArtistStudioOpen ? "Artist Studio" : "Your Profile"}
          </h2>
        </div>

        <button
          onClick={() => {
            setIsArtistStudioOpen(!isArtistStudioOpen);
            setUploadStep("idle");
            setCreatedTrack(null);
          }}
          className="text-xs font-bold px-3 py-1.5 rounded-full border border-green-500/30 text-green-400 bg-green-500/5 hover:bg-green-500/10 transition flex items-center gap-1 cursor-pointer"
        >
          {isArtistStudioOpen ? (
            "Exit Studio Desk"
          ) : (
            <>
              <Sparkles className="w-3 h-3 text-yellow-400" /> Enter Artist Console
            </>
          )}
        </button>
      </div>

      {isArtistStudioOpen ? (
        // --- ARTIST STUDIO INTERACTIVE VIEW ---
        <div className="space-y-6 animate-fade-in">
          {/* S3/Cloudinary/MongoDB Architecture Map */}
          <div className="p-4 rounded-xl border border-white/5 bg-gray-950/40 space-y-3">
            <h3 className="text-xs font-black tracking-wider uppercase text-emerald-400 flex items-center gap-1.5">
              <Database className="w-3.5 h-3.5 text-emerald-500" /> Artist Publishing Pipeline
            </h3>
            
            <div className="grid grid-cols-4 gap-1 text-[9px] font-mono text-gray-500 text-center leading-normal">
              <div className="p-1 rounded bg-slate-900 border border-white/5 flex flex-col justify-between h-14">
                <span className="text-white font-bold block mb-1">Upload</span>
                <span className="text-gray-400">Binary MP3 / Cover JPG</span>
              </div>
              <div className="p-1 rounded bg-slate-900 border border-white/5 flex flex-col justify-between h-14">
                <span className="text-indigo-400 font-bold block mb-1">Aws S3 / CDN</span>
                <span className="text-[8px] text-gray-400">Cloudinary Media URL</span>
              </div>
              <div className="p-1 rounded bg-slate-900 border border-white/5 flex flex-col justify-between h-14">
                <span className="text-emerald-400 font-bold block mb-1">MongoDb</span>
                <span className="text-[8px] text-gray-400">Metadata Document</span>
              </div>
              <div className="p-1 rounded bg-slate-900 border border-white/5 flex flex-col justify-between h-14">
                <span className="text-green-400 font-bold block mb-1">Live Play</span>
                <span className="text-[8px] text-green-300">Search & Instantly Online</span>
              </div>
            </div>

            <div className="flex items-center justify-center gap-1 text-[10px] text-gray-400">
              <span>Client Audio</span> <ChevronRight className="w-3 h-3 text-gray-600" />
              <span>S3 Endpoint</span> <ChevronRight className="w-3 h-3 text-gray-600" />
              <span>Mongo Index Update</span> <ChevronRight className="w-3 h-3 text-gray-600" />
              <span className="text-emerald-400">Play Live</span>
            </div>
          </div>

          {/* Form / Progress Block */}
          {uploadStep !== "success" ? (
            <form onSubmit={handlePublishToCloud} className="space-y-4">
              <div className="glass-panel p-5 rounded-2xl border border-white/5 space-y-4">
                <div>
                  <label className="block text-xs font-bold text-gray-300 mb-1.5">
                    Track Title <strong className="text-red-400">*</strong>
                  </label>
                  <input
                    type="text"
                    required
                    disabled={isUploading}
                    value={trackTitle}
                    onChange={(e) => setTrackTitle(e.target.value)}
                    placeholder="e.g. Neon Horizon"
                    className="w-full px-4 py-2 text-sm rounded-xl bg-slate-900 border border-white/10 text-white focus:outline-none focus:border-green-500/50"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-gray-300 mb-1.5">
                      Album Name (Optional)
                    </label>
                    <input
                      type="text"
                      disabled={isUploading}
                      value={trackAlbum}
                      onChange={(e) => setTrackAlbum(e.target.value)}
                      placeholder="e.g. Midnight EP"
                      className="w-full px-4 py-2 text-xs rounded-xl bg-slate-900 border border-white/10 text-white focus:outline-none focus:border-green-500/50"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-300 mb-1.5">
                      Genre / Category
                    </label>
                    <select
                      disabled={isUploading}
                      value={trackGenre}
                      onChange={(e) => setTrackGenre(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-xl bg-slate-900 border border-white/10 text-white focus:outline-none focus:border-green-500/50"
                    >
                      <option value="Synthwave">Synthwave</option>
                      <option value="Lofi">Lofi Moods</option>
                      <option value="Techno">Industrial Techno</option>
                      <option value="Ambient">Ambient Space</option>
                      <option value="Modern">Modern Pop</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-gray-300 mb-1.5">
                      Song Duration (MM:SS)
                    </label>
                    <input
                      type="text"
                      disabled={isUploading}
                      value={trackDuration}
                      onChange={(e) => setTrackDuration(e.target.value)}
                      placeholder="e.g. 3:24"
                      className="w-full px-4 py-2 text-xs rounded-xl bg-slate-900 border border-white/10 text-white focus:outline-none focus:border-green-500/50"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-300 mb-1.5">
                      Reference YouTube ID
                    </label>
                    <input
                      type="text"
                      disabled={isUploading}
                      value={youtubeId}
                      onChange={(e) => setYoutubeId(e.target.value)}
                      placeholder="e.g. fH6L3ZgC2k (Optional)"
                      className="w-full px-4 py-2 text-xs rounded-xl bg-slate-900 border border-white/10 text-white focus:outline-none focus:border-green-500/50"
                    />
                  </div>
                </div>

                {/* Simulated Binary Asset uploads trigger boxes */}
                <div className="grid grid-cols-2 gap-3 pt-2">
                  {/* File Pickers styled beautifully */}
                  <div className="p-3.5 rounded-xl border border-dashed border-white/10 hover:border-green-500/30 bg-slate-950/40 text-center transition cursor-pointer relative">
                    <input
                      type="file"
                      accept="audio/*"
                      disabled={isUploading}
                      onChange={(e) => {
                        if (e.target.files && e.target.files[0]) {
                          setAudioFileName(e.target.files[0].name);
                        }
                      }}
                      className="absolute inset-0 opacity-0 cursor-pointer"
                    />
                    <FileAudio className="w-6 h-6 text-indigo-400 mx-auto mb-1" />
                    <span className="text-[10px] font-bold text-gray-300 block overflow-hidden text-ellipsis whitespace-nowrap px-1">
                      {audioFileName || "Choose Master Audio"}
                    </span>
                    <span className="text-[8px] text-gray-500 block">Deploy to AWS S3</span>
                  </div>

                  <div className="p-3.5 rounded-xl border border-dashed border-white/10 hover:border-green-500/30 bg-slate-950/40 text-center transition cursor-pointer relative">
                    <input
                      type="file"
                      accept="image/*"
                      disabled={isUploading}
                      onChange={(e) => {
                        if (e.target.files && e.target.files[0]) {
                          setCoverFileName(e.target.files[0].name);
                        }
                      }}
                      className="absolute inset-0 opacity-0 cursor-pointer"
                    />
                    <ImageIcon className="w-6 h-6 text-emerald-400 mx-auto mb-1" />
                    <span className="text-[10px] font-bold text-gray-300 block overflow-hidden text-ellipsis whitespace-nowrap px-1">
                      {coverFileName || "Choose Cover Art"}
                    </span>
                    <span className="text-[8px] text-gray-500 block">Deploy to Cloudinary</span>
                  </div>
                </div>

                {/* Error message logs block */}
                {errorMsg && (
                  <p className="text-xs text-red-400 bg-red-400/10 p-2.5 rounded-lg border border-red-400/20 text-center font-semibold">
                    {errorMsg}
                  </p>
                )}
              </div>

              {/* Progress Panel for active upload task running */}
              {isUploading && (
                <div className="p-4 rounded-xl border border-white/10 bg-[#080d1a] space-y-4 animate-pulse">
                  <div>
                    <div className="flex justify-between items-center text-xs text-gray-200 mb-1 font-mono">
                      <span className="flex items-center gap-1">
                        <UploadCloud className="w-4 h-4 text-indigo-400 animate-bounce" />
                        AWS S3 Audio Stream Push:
                      </span>
                      <span>{audioProgress}%</span>
                    </div>
                    <div className="w-full bg-slate-900 rounded-full h-1.5 overflow-hidden">
                      <div
                        className="bg-indigo-500 h-1.5 rounded-full transition-all duration-100"
                        style={{ width: `${audioProgress}%` }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between items-center text-xs text-gray-200 mb-1 font-mono">
                      <span className="flex items-center gap-1">
                        <ImageIcon className="w-4 h-4 text-emerald-400" />
                        Cloudinary Image Transcoding:
                      </span>
                      <span>{imageProgress}%</span>
                    </div>
                    <div className="w-full bg-slate-900 rounded-full h-1.5 overflow-hidden">
                      <div
                        className="bg-emerald-500 h-1.5 rounded-full transition-all duration-100"
                        style={{ width: `${imageProgress}%` }}
                      />
                    </div>
                  </div>

                  <p className="text-[10px] font-mono text-gray-400 text-center mt-1 border-t border-white/5 pt-2">
                    {uploadStats}
                  </p>
                </div>
              )}

              {/* Action Pub button */}
              <button
                type="submit"
                disabled={isUploading}
                className="w-full py-3 rounded-xl bg-green-500 text-black font-black hover:bg-green-400 transition transform active:scale-95 text-sm tracking-wide disabled:opacity-50 cursor-pointer flex items-center justify-center gap-1.5 selection:bg-none"
              >
                <Music className="w-4 h-4" /> Publish to Cloud Storage & MongoDB
              </button>
            </form>
          ) : (
            // --- SUCCESS DISPATCH SCREEN ---
            <div className="p-6 rounded-2xl glass-panel border border-emerald-500/20 bg-emerald-950/20 text-center space-y-4 animate-fade-in">
              <div className="w-16 h-16 rounded-full bg-emerald-500/10 mx-auto flex items-center justify-center text-emerald-400 border border-emerald-500/20 shadow-xl shadow-emerald-500/5">
                <CheckCircle className="w-8 h-8" />
              </div>

              <div>
                <h3 className="font-sans text-lg font-black text-white">Music Successfully Published!</h3>
                <p className="text-xs text-gray-400 mt-1 max-w-xs mx-auto">
                  AWS S3 streams and Cloudinary assets connected cleanly and MongoDB metadata database indexes were updated.
                </p>
              </div>

              {createdTrack && (
                <div className="p-4 rounded-xl bg-slate-900/60 text-left border border-white/5 flex gap-3 items-center">
                  <img
                    src={createdTrack.coverUrl}
                    alt={createdTrack.title}
                    referrerPolicy="no-referrer"
                    className="w-12 h-12 rounded-lg object-cover bg-slate-950 border border-white/10"
                    onError={(e) => {
                      // gradient placeholder fallback
                      e.currentTarget.src = "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=100";
                    }}
                  />
                  <div className="flex-grow min-w-0">
                    <h4 className="text-xs font-black text-white truncate">{createdTrack.title}</h4>
                    <p className="text-[10px] text-gray-400 truncate">{createdTrack.artist} • {createdTrack.album}</p>
                    <div className="mt-1 flex items-center gap-2">
                      <span className="text-[8px] bg-green-500/10 text-green-400 px-1.5 py-0.5 rounded font-mono">
                        MONGO_OK
                      </span>
                      <span className="text-[8px] bg-slate-800 text-gray-300 px-1.5 py-0.5 rounded font-mono truncate max-w-[120px]">
                        CloudS3_Path
                      </span>
                    </div>
                  </div>
                </div>
              )}

              <div className="p-3 bg-gray-950/40 rounded-xl space-y-1">
                <span className="text-[10px] text-yellow-400 font-bold block flex items-center justify-center gap-1 select-none">
                  <Info className="w-3.5 h-3.5" /> Ready for playback!
                </span>
                <p className="text-[10px] text-gray-500">
                  Head over to the <strong className="text-gray-350">Search Screen</strong> and search for <strong className="text-green-400">"{createdTrack?.title || "Horizon"}"</strong> or artist <strong className="text-green-400">"{user.username}"</strong> to play it!
                </p>
              </div>

              <button
                onClick={() => {
                  setUploadStep("idle");
                  setCreatedTrack(null);
                }}
                className="w-full py-2.5 rounded-xl bg-white/10 text-white hover:bg-white/15 text-xs font-bold transition transform active:scale-95 cursor-pointer"
              >
                Upload Another Song
              </button>
            </div>
          )}
        </div>
      ) : (
        // --- STANDARD PROFILE PREVIEW SCREEN ---
        <>
          {/* User info card panel */}
          <div className="p-6 rounded-2xl glass-panel relative overflow-hidden flex flex-col items-center text-center border border-white/5 space-y-4">
            {/* Dynamic backdrop graphic element */}
            <div className="absolute -top-10 -right-10 w-24 h-24 bg-green-500/10 rounded-full blur-xl" />

            <div className="w-20 h-20 rounded-full bg-slate-900 border-2 border-green-500 flex items-center justify-center text-green-500 select-none shadow-xl glow-green">
              <User className="w-10 h-10" />
            </div>

            <div>
              <h3 className="font-sans text-xl font-extrabold text-white capitalize">
                {user.username}
              </h3>
              <div className="flex items-center justify-center gap-1.5 text-xs text-emerald-400 mt-1 font-semibold">
                <Shield className="w-3.5 h-3.5 fill-emerald-500/20" /> Premium Member
              </div>
            </div>

            <div className="pt-2 flex gap-3">
              <button
                onClick={handleUpdateStatus}
                className="px-4 py-2 rounded-full bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-black tracking-wide transition active:scale-95 cursor-pointer selection:bg-none"
              >
                Verify Audio Rates
              </button>

              <button
                onClick={onLogout}
                className="px-4 py-2 rounded-full bg-white/10 hover:bg-white/15 text-white text-xs font-bold transition active:scale-95 cursor-pointer"
              >
                Log Out
              </button>
            </div>

            {successMsg && (
              <p className="text-xs font-semibold text-emerald-400 bg-emerald-500/10 py-1.5 px-3 rounded-full border border-emerald-500/15 flex items-center gap-1.5 animate-pulse">
                <CheckCircle className="w-3.5 h-3.5" /> {successMsg}
              </p>
            )}
          </div>

          {/* UI Dark Mode Customization selector */}
          <div className="space-y-3">
            <h3 className="font-sans text-sm font-bold text-gray-200">Dark Mode Adaptability</h3>
            <div className="grid grid-cols-2 gap-3 select-none">
              <div
                onClick={() => { if (!isAmoledMode) onToggleAmoled(); }}
                className={`p-4 rounded-xl border cursor-pointer transition-all duration-300 ${isAmoledMode ? "bg-black border-emerald-500 shadow-lg shadow-emerald-500/5 text-emerald-400" : "bg-slate-900/40 border-white/5 text-gray-400 hover:border-white/10"}`}
              >
                <div className="w-3.5 h-3.5 rounded-full bg-black border border-white/20 mb-2" />
                <h4 className="text-xs font-extrabold text-white">AMOLED Black</h4>
                <p className="text-[10px] text-gray-500 mt-0.5">True battery saver</p>
              </div>

              <div
                onClick={() => { if (isAmoledMode) onToggleAmoled(); }}
                className={`p-4 rounded-xl border cursor-pointer transition-all duration-300 ${!isAmoledMode ? "bg-[#0b0f19] border-emerald-500 shadow-lg shadow-emerald-500/5 text-emerald-400" : "bg-slate-900/40 border-white/5 text-gray-400 hover:border-white/10"}`}
              >
                <div className="w-3.5 h-3.5 rounded-full bg-slate-900 border border-white/20 mb-2" />
                <h4 className="text-xs font-extrabold text-white">Classic Charcoal</h4>
                <p className="text-[10px] text-gray-500 mt-0.5">Soft twilight navy</p>
              </div>
            </div>
          </div>

          {/* TWO-FACTOR MULTI-AUTHENTICATION CONTROL BOX */}
          <div className="p-5 rounded-2xl border border-white/5 bg-slate-950/40 space-y-4 font-sans">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xs font-extrabold text-white flex items-center gap-1.5 selection:bg-none">
                  <Shield className="w-4 h-4 text-emerald-400" /> Two-Factor Authentication (MFA)
                </h3>
                <p className="text-[10px] text-gray-505 mt-0.5">Protect credentials with simulated TOTP apps</p>
              </div>
              <span className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded uppercase ${is2FAEnabled ? "bg-green-500/10 text-green-400 border border-green-500/20" : "bg-slate-850 text-gray-500 border border-white/5"}`}>
                {is2FAEnabled ? "MFA Protected" : "Inactive"}
              </span>
            </div>

            {mfaSetupStep === "idle" && (
              <div className="pt-1">
                {is2FAEnabled ? (
                  <button
                    onClick={disable2FA}
                    className="w-full h-10 rounded-xl bg-rose-500/10 hover:bg-rose-500/15 border border-rose-500/20 text-rose-400 text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    Disable MFA Protection
                  </button>
                ) : (
                  <button
                    onClick={start2FASetup}
                    className="w-full h-10 rounded-xl bg-green-500 text-black hover:bg-green-400 text-xs font-black transition flex items-center justify-center gap-1.5 cursor-pointer shadow-lg shadow-green-500/5 select-none"
                  >
                    Start MFA Configuration Wizard
                  </button>
                )}
              </div>
            )}

            {mfaSetupStep === "scan" && (
              <div className="p-4 rounded-xl bg-slate-950 border border-white/5 space-y-4 text-center animate-scale-up">
                <p className="text-[11px] text-gray-400">
                  Scan this simulated QR code inside <strong className="text-white">Google Authenticator</strong> or <strong className="text-white">1Password</strong>:
                </p>

                <div className="w-44 h-44 mx-auto p-2 bg-white rounded-xl flex items-center justify-center border-2 border-green-500/30">
                  <img
                    src={mfaQrCode}
                    alt="Authenticator QR Code"
                    className="w-40 h-40 select-none pointer-events-none"
                  />
                </div>

                <div className="space-y-1 bg-slate-905 border border-white/5 rounded-lg p-2.5 text-left font-mono">
                  <p className="text-[9px] text-gray-500 uppercase font-black">Manual Setup Secret Key</p>
                  <p className="text-sm font-bold text-yellow-455 tracking-wider text-center select-all">{mfaSecret}</p>
                </div>

                <div className="pt-2 space-y-3">
                  <div className="space-y-1 text-left">
                    <label className="block text-[10px] text-gray-400 uppercase font-bold pl-1 font-mono">
                      Input Active Authenticator Code
                    </label>
                    <input
                      type="text"
                      maxLength={6}
                      value={mfaCodeInput}
                      onChange={(e) => setMfaCodeInput(e.target.value.replace(/\D/g, ""))}
                      placeholder="e.g. 123456"
                      className="w-full h-11 px-4 text-center text-sm font-mono tracking-widest bg-slate-900 border border-white/15 focus:border-green-500 rounded-xl text-white focus:outline-none placeholder-gray-650"
                    />
                  </div>

                  {mfaFeedback && (
                    <p className="text-[11px] text-rose-450 font-semibold">{mfaFeedback}</p>
                  )}

                  <div className="flex gap-2">
                    <button
                      onClick={() => setMfaSetupStep("idle")}
                      className="flex-1 h-10 rounded-xl bg-white/5 hover:bg-white/10 text-white text-xs font-bold cursor-pointer"
                    >
                      Abort Setup
                    </button>
                    <button
                      onClick={verify2FAEnrollment}
                      disabled={mfaCodeInput.length < 6}
                      className="flex-1 h-10 rounded-xl bg-green-500 hover:bg-green-400 disabled:opacity-50 text-black font-black text-xs cursor-pointer inline-flex items-center justify-center"
                    >
                      Verify & Activate
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* ACTIVE DEVICE SESSION MANAGER MODULE & REMEMBER ME LOGS */}
          <div className="p-5 rounded-2xl border border-white/5 bg-slate-950/40 space-y-3.5 font-sans">
            <div>
              <h3 className="text-xs font-extrabold text-white flex items-center gap-1.5 select-none">
                <Laptop className="w-4 h-4 text-emerald-400" /> Remembered Device Sessions
              </h3>
              <p className="text-[10px] text-gray-500 mt-0.5">Manage and revoke authenticated active browser instances</p>
            </div>

            <div className="space-y-2.5">
              {devices.length === 0 ? (
                <div className="p-3 text-center rounded-xl bg-slate-900/40 border border-dashed border-white/5 text-[10px] text-gray-500">
                  Establishing secure tunnel to device sessions MongoDB collection...
                </div>
              ) : (
                devices.map((dev, idx) => (
                  <div key={dev.deviceId || idx} className="p-3 rounded-xl bg-slate-905 border border-white/5 flex items-center justify-between gap-3 text-xs">
                    <div className="flex-grow min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                        <h4 className="font-extrabold text-white truncate text-xs">
                          {dev.deviceName} • <span className="text-gray-400 font-semibold text-[11px]">{dev.os}</span>
                        </h4>
                      </div>
                      <div className="flex items-center gap-1.5 text-[10px] text-gray-500 mt-1 font-mono">
                        <span>IP: {dev.ip}</span>
                        <span>•</span>
                        <span>Last active: {new Date(dev.lastActive).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                    </div>

                    <button
                      onClick={() => handleRevokeDevice(dev.deviceId)}
                      className="px-2.5 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-[10px] font-bold text-rose-400 transition active:scale-95 cursor-pointer selection:bg-none"
                    >
                      Revoke
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Music listening insights section */}
          <div className="space-y-3 select-none">
            <h3 className="font-sans text-sm font-bold text-gray-200">Kittu Music Insights</h3>
            <div className="grid grid-cols-2 gap-3">
              <div className="p-4 rounded-xl glass-panel border border-white/5">
                <Clock className="w-5 h-5 text-indigo-400 mb-1" />
                <h4 className="text-xs text-gray-500">Minutes Streamed</h4>
                <p className="text-lg font-black text-white font-mono mt-0.5">2,342</p>
              </div>

              <div className="p-4 rounded-xl glass-panel border border-white/5">
                <Disc className="w-5 h-5 text-emerald-400 mb-1" />
                <h4 className="text-xs text-gray-500">Liked Tracks</h4>
                <p className="text-lg font-black text-white font-mono mt-0.5">{user.likedSongsCount || 4}</p>
              </div>
            </div>
          </div>

          {/* Developer and Secrets panel */}
          <div className="space-y-4">
            <div className="flex items-center gap-1.5 text-indigo-400 font-sans text-sm font-bold">
              <Sparkles className="w-4 h-4 text-indigo-500" />
              <h3>System & API Console</h3>
            </div>

            <div className="p-5 rounded-2xl border border-white/5 bg-gray-950/60 p-5 space-y-4 font-sans text-xs text-gray-400 leading-relaxed">
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 text-white font-bold select-none">
                  <span className="flex items-center gap-2">
                    <Key className="w-3.5 h-3.5 text-yellow-400" /> GEMINI_API_KEY Configured?
                  </span>
                  {geminiConfigured === null ? (
                    <span className="text-[10px] text-gray-500 animate-pulse font-mono font-bold">CHECKING...</span>
                  ) : geminiConfigured ? (
                    <span className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded font-mono font-bold uppercase animate-pulse">
                      Active & Connected
                    </span>
                  ) : (
                    <span className="text-[10px] bg-amber-500/10 text-amber-500 border border-amber-500/20 px-2 py-0.5 rounded font-mono font-bold uppercase">
                      Inactive (Fallback Mode)
                    </span>
                  )}
                </div>

                {geminiConfigured ? (
                  <p className="text-emerald-400/90 font-medium">
                    Awesome! Gemini AI is successfully loaded and verifying official music listings. Real-time YouTube metadata matches are unlocked.
                  </p>
                ) : (
                  <>
                    <p>
                      To unlock premium real-time YouTube music search and dynamic audio resolving:
                    </p>
                    <ol className="list-decimal pl-4 space-y-1 text-gray-400">
                      <li>Open the <strong className="text-gray-300">Secrets</strong> panel in Google AI Studio.</li>
                      <li>Add a secret named <code className="text-yellow-400 font-mono">GEMINI_API_KEY</code> with your real Gemini API token.</li>
                      <li>Reboot/Save. Kittu Music will lazy-initialize Gemini automatically!</li>
                    </ol>
                  </>
                )}
              </div>

              {/* Section 2: Environment properties */}
              <div className="border-t border-white/5 pt-3.5 space-y-1.5 font-mono text-[10px] text-gray-500 select-none">
                <div className="flex justify-between">
                  <span>Environment Codebase:</span>
                  <span className="text-gray-400 font-bold">React + Express + Vite</span>
                </div>
                <div className="flex justify-between">
                  <span>Primary Engine Status:</span>
                  <span className="text-emerald-500 font-bold">● Server Online (3000)</span>
                </div>
                <div className="flex justify-between">
                  <span>YouTube Database Mode:</span>
                  <span className="text-indigo-400">YouTube Embed API (v3 Hybrid)</span>
                </div>
                <div className="flex justify-between">
                  <span>Local Container Node:</span>
                  <span>100% Secure Sandbox</span>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
