import React from 'react';
import { Mic, MicOff, Video, VideoOff, MonitorUp, PhoneOff, MessageSquare } from 'lucide-react';
import clsx from 'clsx';
import { useNavigate } from 'react-router-dom';

const ControlBar = ({ 
  audioMuted, 
  videoMuted, 
  isScreenSharing, 
  onToggleAudio, 
  onToggleVideo, 
  onShareScreen,
  onToggleChat,
  chatOpen
}) => {
  const navigate = useNavigate();

  const handleLeave = () => {
    // Navigate home, optionally refresh to clear state
    navigate('/');
    window.location.reload(); 
  };

  return (
    <div className="h-20 bg-gray-950 flex items-center justify-between px-6 border-t border-gray-800 shrink-0">
      <div className="flex-1 hidden md:flex items-center">
        <span className="text-gray-400 font-medium text-lg border-l-2 border-gray-700 pl-4">
          Google Meet Clone
        </span>
      </div>

      <div className="flex-1 flex justify-center items-center gap-4">
        {/* Audio Toggle */}
        <button
          onClick={onToggleAudio}
          className={clsx(
            "p-3.5 rounded-full transition-colors duration-200 shadow-lg",
            audioMuted ? "bg-red-500 hover:bg-red-600 text-white" : "bg-gray-800 hover:bg-gray-700 text-white"
          )}
          title={audioMuted ? "Turn on microphone" : "Turn off microphone"}
        >
          {audioMuted ? <MicOff size={22} /> : <Mic size={22} />}
        </button>

        {/* Video Toggle */}
        <button
          onClick={onToggleVideo}
          className={clsx(
            "p-3.5 rounded-full transition-colors duration-200 shadow-lg",
            videoMuted ? "bg-red-500 hover:bg-red-600 text-white" : "bg-gray-800 hover:bg-gray-700 text-white"
          )}
          title={videoMuted ? "Turn on camera" : "Turn off camera"}
        >
          {videoMuted ? <VideoOff size={22} /> : <Video size={22} />}
        </button>

        {/* Screen Share */}
        <button
          onClick={onShareScreen}
          className={clsx(
            "p-3.5 rounded-full transition-colors duration-200 shadow-lg hidden sm:flex",
            isScreenSharing ? "bg-blue-500 hover:bg-blue-600 text-white" : "bg-gray-800 hover:bg-gray-700 text-white"
          )}
          title="Present now"
        >
          <MonitorUp size={22} />
        </button>

        {/* Leave Call */}
        <button
          onClick={handleLeave}
          className="p-3.5 px-6 rounded-full bg-red-600 hover:bg-red-700 text-white transition-colors duration-200 shadow-lg"
          title="Leave call"
        >
          <PhoneOff size={22} className="rotate-135" />
        </button>
      </div>

      <div className="flex-1 flex justify-end items-center">
        <button
          onClick={onToggleChat}
          className={clsx(
            "p-3.5 rounded-full transition-colors duration-200 shadow-lg",
            chatOpen ? "bg-blue-500/20 text-blue-400" : "bg-transparent hover:bg-gray-800 text-gray-300"
          )}
          title="Chat with everyone"
        >
          <MessageSquare size={22} />
        </button>
      </div>
    </div>
  );
};

export default ControlBar;
