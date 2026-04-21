import React from 'react';
import VideoTile from './VideoTile';
import clsx from 'clsx';

const VideoGrid = ({ stream, peers, localAudioMuted }) => {
  const peerList = Object.entries(peers);
  const totalTiles = 1 + peerList.length; // Local + remote

  // Determine grid layout based on number of participants
  let gridClass = "grid-cols-1 md:grid-cols-2"; // 1-2 participants
  if (totalTiles > 2) gridClass = "grid-cols-2 md:grid-cols-2"; // 3-4
  if (totalTiles > 4) gridClass = "grid-cols-2 md:grid-cols-3"; // 5-6
  if (totalTiles > 6) gridClass = "grid-cols-3 md:grid-cols-4"; // 7+

  return (
    <div className={clsx("w-full h-full p-4 grid gap-4 place-items-center", gridClass)}>
      {/* Local Video */}
      <div className="w-full aspect-video min-h-[150px] max-h-full">
        <VideoTile 
          stream={stream} 
          name="You" 
          isLocal={true} 
          isMuted={localAudioMuted} 
        />
      </div>

      {/* Remote Videos */}
      {peerList.map(([peerId, data]) => {
        // We lack a robust way to determine remote mute state without a signaling server
        // sending 'mute' events. For simplicity in this iteration, we assume unmuted unless 
        // audio tracks are missing.
        const remoteAudioTrack = data.stream?.getAudioTracks()[0];
        const isRemoteMuted = !remoteAudioTrack || !remoteAudioTrack.enabled;
        
        return (
          <div key={peerId} className="w-full aspect-video min-h-[150px] max-h-full">
            <VideoTile 
              stream={data.stream} 
              name={peerId.substring(0, 6)} // display part of peer ID as Name since no DB
              isLocal={false}
              isMuted={isRemoteMuted}
            />
          </div>
        );
      })}
    </div>
  );
};

export default VideoGrid;
