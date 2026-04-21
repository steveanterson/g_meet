import React, { useEffect, useState, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { RoomContext } from '../context/RoomContext';
import VideoGrid from '../components/VideoGrid';
import ControlBar from '../components/ControlBar';
import Chat from '../components/Chat';
import { Copy, Check } from 'lucide-react';

const MeetingRoom = () => {
  const { id } = useParams(); // The Room ID or Host Peer ID
  const navigate = useNavigate();
  const { 
    peerId, 
    stream, 
    peers, 
    joinRoom,
    toggleAudio,
    toggleVideo,
    shareScreen
  } = useContext(RoomContext);

  const [audioMuted, setAudioMuted] = useState(false);
  const [videoMuted, setVideoMuted] = useState(false);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [hasJoined, setHasJoined] = useState(false);

  useEffect(() => {
    // If we have a peer connection ready and we aren't the host, join the room
    if (peerId && id && peerId !== id && !hasJoined) {
      console.log('Joining room:', id);
      joinRoom(id);
      setHasJoined(true);
    }
  }, [peerId, id, joinRoom, hasJoined]);

  const handleCopyLink = () => {
    const link = window.location.href;
    navigator.clipboard.writeText(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleToggleAudio = () => {
    const enabled = toggleAudio();
    setAudioMuted(!enabled); // enabled means NOT muted
  };

  const handleToggleVideo = () => {
    const enabled = toggleVideo();
    setVideoMuted(!enabled);
  };

  const handleShareScreen = () => {
    if (!isScreenSharing) {
      shareScreen();
      setIsScreenSharing(true);
    } else {
      // The stop screen sharing logic in context currently handles it automatically on track end.
      // For simplicity in this UI, we just toggle local state.
      // True implementation would have context return a function to stop it manually.
      setIsScreenSharing(false);
    }
  };

  if (!stream) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center text-white">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
          <p>Requesting camera and microphone access...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen w-full bg-gray-950 flex flex-col overflow-hidden relative">
      
      {/* Main Content Area */}
      <div className="flex-1 flex overflow-hidden">
        {/* Video Grid Section */}
        <div className="flex-1 flex flex-col relative transition-all duration-300">
          
          {/* Top Info Overlay */}
          <div className="absolute top-4 left-4 z-10 hidden md:block">
            <div className="bg-black/60 backdrop-blur-md px-4 py-2 rounded-lg flex items-center gap-4 shadow-lg border border-gray-800">
              <span className="text-white font-medium">Room: {id}</span>
              <button 
                onClick={handleCopyLink}
                className="text-gray-400 hover:text-white transition-colors flex items-center gap-1.5 text-sm"
              >
                {copied ? <Check size={16} className="text-green-500" /> : <Copy size={16} />}
                {copied ? 'Copied URL' : 'Copy info'}
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-hidden p-4">
            <VideoGrid 
              stream={stream} 
              peers={peers} 
              localAudioMuted={audioMuted} 
            />
          </div>
        </div>

        {/* Chat Sidebar */}
        {chatOpen && (
          <Chat onClose={() => setChatOpen(false)} />
        )}
      </div>

      {/* Bottom Control Bar */}
      <ControlBar 
        audioMuted={audioMuted}
        videoMuted={videoMuted}
        isScreenSharing={isScreenSharing}
        onToggleAudio={handleToggleAudio}
        onToggleVideo={handleToggleVideo}
        onShareScreen={handleShareScreen}
        onToggleChat={() => setChatOpen(!chatOpen)}
        chatOpen={chatOpen}
      />
    </div>
  );
};

export default MeetingRoom;
