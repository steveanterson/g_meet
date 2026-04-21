import React, { useCallback, useEffect } from 'react';
import { MicOff, User } from 'lucide-react';
import clsx from 'clsx';

const VideoTile = ({ stream, name, isLocal, isMuted }) => {
  const videoRef = useCallback((node) => {
    if (node && stream) {
      node.srcObject = stream;
      // Ensure the video plays aggressively across all browsers
      const playPromise = node.play();
      if (playPromise !== undefined) {
        playPromise.catch(error => {
          console.error("Auto-play was prevented or failed:", error);
        });
      }
    }
  }, [stream]);

  // Use props directly if provided, fallback to track state to handle remote peers
  const hasVideo = stream && stream.getVideoTracks().length > 0 
    ? stream.getVideoTracks()[0].enabled 
    : false;

  return (
    <div className="relative w-full h-full bg-gray-800 rounded-xl overflow-hidden shadow-sm group">
      {hasVideo ? (
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted={isLocal} // Always mute local video playback to prevent echo
          className={clsx(
            "w-full h-full object-cover",
            isLocal && "scale-x-[-1]" // Mirror local video
          )}
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center bg-gray-800">
          <div className="w-24 h-24 rounded-full bg-blue-600 flex items-center justify-center text-4xl text-white">
            {name.charAt(0).toUpperCase()}
          </div>
        </div>
      )}

      {/* Overlay details */}
      <div className="absolute bottom-4 left-4 flex items-center gap-2 bg-black/50 backdrop-blur-md px-3 py-1.5 rounded-lg">
        {isMuted && (
          <div className="bg-red-500 rounded-full p-1 text-white">
            <MicOff size={14} />
          </div>
        )}
        <span className="text-sm font-medium text-white drop-shadow-md">
          {name} {isLocal && "(You)"}
        </span>
      </div>
    </div>
  );
};

export default VideoTile;
