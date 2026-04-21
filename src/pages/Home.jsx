import React, { useContext, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { RoomContext } from '../context/RoomContext';
import { Video, Keyboard, Link2 } from 'lucide-react';

const Home = () => {
  const { peerId } = useContext(RoomContext);
  const [joinId, setJoinId] = useState('');
  const navigate = useNavigate();

  const handleCreateMeeting = () => {
    if (peerId) {
      navigate(`/room/${peerId}`);
    }
  };

  const handleJoinMeeting = (e) => {
    e.preventDefault();
    const input = joinId.trim();
    if (input) {
      let roomId = input;
      // If user pasted a full URL, extract just the ID at the end
      if (input.includes('/') || input.includes('http')) {
        const parts = input.split('/');
        roomId = parts[parts.length - 1];
      }
      navigate(`/room/${roomId}`);
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white flex flex-col items-center justify-center p-6 sm:p-12 relative overflow-hidden">
      
      {/* Background Decor */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-600/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-purple-600/20 rounded-full blur-[120px] pointer-events-none" />

      {/* Main Content */}
      <div className="w-full max-w-7xl grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12 items-center z-10">
        
        {/* Left Side: Call to Action */}
        <div className="space-y-6 lg:space-y-8">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-normal tracking-tight leading-tight">
            Premium video meetings. <br />
            <span className="text-gray-400">Now free for everyone.</span>
          </h1>
          <p className="text-gray-400 text-base lg:text-lg max-w-lg">
            We re-engineered the service we built for secure business meetings, Google Meet, to make it free and available for all.
          </p>

          <div className="flex flex-col sm:flex-row items-center gap-4 pt-4">
            <button
              onClick={handleCreateMeeting}
              disabled={!peerId}
              className="w-full sm:w-auto whitespace-nowrap shrink-0 flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-md font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Video size={20} className="shrink-0" />
              New meeting
            </button>

            <form onSubmit={handleJoinMeeting} className="w-full sm:w-auto flex flex-1 items-center gap-2 mt-4 sm:mt-0">
              <div className="relative flex-grow">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                  <Keyboard size={18} />
                </div>
                <input
                  type="text"
                  placeholder="Enter a code or link"
                  value={joinId}
                  onChange={(e) => setJoinId(e.target.value)}
                  className="w-full bg-transparent border border-gray-700 focus:border-blue-500 rounded-md py-3 pl-10 pr-4 text-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-blue-500 transition-all font-mono"
                />
              </div>
              <button
                type="submit"
                disabled={!joinId.trim()}
                className="px-6 py-3 text-blue-400 whitespace-nowrap hover:bg-gray-800 rounded-md font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-transparent"
              >
                Join
              </button>
            </form>
          </div>

          <div className="pt-8 border-t border-gray-800 mt-12 flex items-center gap-3 text-sm text-gray-400">
            <Link2 size={16} />
            <p>
              Your personal meeting ID is <span className="text-white font-mono bg-gray-800 px-2 py-1 rounded">{peerId || 'Loading...'}</span>
            </p>
          </div>
        </div>

        {/* Right Side: Visual */}
        <div className="hidden md:flex flex-col items-center justify-center space-y-6">
           {/* Generating a placeholder mockup representing video call UI using CSS */}
           <div className="w-full max-w-md aspect-video bg-gray-800 rounded-xl overflow-hidden shadow-2xl ring-1 ring-gray-700 relative group">
              <div className="absolute inset-0 flex items-center justify-center text-gray-500">
                <Video size={64} className="opacity-20" />
              </div>
              <div className="absolute bottom-4 left-4 font-medium text-white drop-shadow-md">
                You
              </div>
           </div>
           <p className="text-center text-gray-400 max-w-sm">
             Get a link you can share with others to easily start a meeting on the go.
           </p>
        </div>

      </div>
    </div>
  );
};

export default Home;
