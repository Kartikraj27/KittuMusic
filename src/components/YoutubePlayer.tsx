/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef } from "react";
import { Track } from "../types";

interface YoutubePlayerProps {
  track: Track | null;
  isPlaying: boolean;
  volume: number;
  onTrackEnded: () => void;
}

export const YoutubePlayer: React.FC<YoutubePlayerProps> = ({
  track,
  isPlaying,
  volume,
  onTrackEnded,
}) => {
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    // Listen for messages from the YouTube Iframe Player API, including video finished events
    const handleYTMessage = (event: MessageEvent) => {
      if (!event.origin.includes("youtube.com") && !event.origin.includes("youtube-nocookie.com")) {
        return;
      }
      try {
        let data = event.data;
        if (typeof data === "string") {
          data = JSON.parse(data);
        }
        // playerState 0 represents ENDED in the YouTube Player API
        if (data && data.event === "infoDelivery" && data.info && data.info.playerState === 0) {
          console.log("Track finished. Transitioning queue forward...");
          onTrackEnded();
        }
      } catch (err) {
        // Handle non-JSON or unrelated messages gracefully
      }
    };
    window.addEventListener("message", handleYTMessage);
    return () => window.removeEventListener("message", handleYTMessage);
  }, [onTrackEnded]);

  // Command play/pause changes via HTML5 postMessage to prevent reloading the entire iframe element
  useEffect(() => {
    if (!iframeRef.current || !track) return;

    const sendPlayerCommand = (func: string, args: any = "") => {
      try {
        iframeRef.current?.contentWindow?.postMessage(
          JSON.stringify({ event: "command", func, args }),
          "*"
        );
      } catch (err) {
        console.warn("Could not post message to YouTube Player:", err);
      }
    };

    const timer = setTimeout(() => {
      if (isPlaying) {
        sendPlayerCommand("playVideo");
      } else {
        sendPlayerCommand("pauseVideo");
      }
      sendPlayerCommand("setVolume", [volume]);
    }, 300);

    return () => clearTimeout(timer);
  }, [isPlaying, track?.youtubeId]);

  // Fluid volume changes without buffering delays
  useEffect(() => {
    if (!iframeRef.current || !track) return;
    try {
      iframeRef.current.contentWindow?.postMessage(
        JSON.stringify({ event: "command", func: "setVolume", args: [volume] }),
        "*"
      );
    } catch (err) {
      console.warn("Could not set volume on YouTube Player:", err);
    }
  }, [volume, track?.youtubeId]);

  // Synchronize dynamic seek requests
  useEffect(() => {
    const handleSeekEvent = (e: Event) => {
      const customEvent = e as CustomEvent<{ seconds: number }>;
      const seconds = customEvent.detail?.seconds;
      if (typeof seconds === "number" && iframeRef.current && track) {
        try {
          iframeRef.current.contentWindow?.postMessage(
            JSON.stringify({ event: "command", func: "seekTo", args: [seconds, true] }),
            "*"
          );
        } catch (err) {
          console.warn("Could not post seekTo command to YouTube Player:", err);
        }
      }
    };
    window.addEventListener("yt-seek", handleSeekEvent);
    return () => window.removeEventListener("yt-seek", handleSeekEvent);
  }, [track?.youtubeId]);

  if (!track) return null;

  // Make the embedUrl static for a given video ID to prevent any reload during play, pause, or volume adjustments
  const embedUrl = `https://www.youtube.com/embed/${track.youtubeId}?autoplay=1&enablejsapi=1&controls=1&origin=${encodeURIComponent(
    window.location.origin
  )}`;

  return (
    <div className="fixed -top-[9999px] left-0 pointer-events-none z-0 overflow-hidden">
      {track.youtubeId && (
        <iframe
          ref={iframeRef}
          src={embedUrl}
          title={track.title}
          className="w-[200px] h-[200px]"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          referrerPolicy="no-referrer"
          id="kittu-youtube-player"
        />
      )}
    </div>
  );
};
