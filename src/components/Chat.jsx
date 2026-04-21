import React, { useState, useRef, useEffect, useContext } from 'react';
import { Send, X } from 'lucide-react';
import { RoomContext } from '../context/RoomContext';

const Chat = ({ onClose }) => {
  const { messages, sendMessage } = useContext(RoomContext);
  const [text, setText] = useState('');
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (text.trim()) {
      sendMessage(text.trim(), 'You');
      setText('');
    }
  };

  return (
    <div className="w-full sm:w-80 h-full bg-gray-900 border-l border-gray-800 flex flex-col shrink-0">
      <div className="h-16 flex items-center justify-between px-4 border-b border-gray-800 shrink-0">
        <h2 className="text-lg font-medium text-white">In-call messages</h2>
        <button 
          onClick={onClose}
          className="p-2 hover:bg-gray-800 rounded-full text-gray-400 transition-colors"
        >
          <X size={20} />
        </button>
      </div>

      <div className="flex-1 p-4 overflow-y-auto overflow-x-hidden space-y-4 custom-scrollbar">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center text-gray-500 space-y-2">
            <p>Messages can only be seen by people in the call and are deleted when the call ends.</p>
          </div>
        ) : (
          messages.map((msg, idx) => {
            const isMe = msg.sender === 'You';
            return (
              <div key={idx} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} max-w-full`}>
                <span className="text-xs text-gray-500 mb-1 px-1">
                  {msg.sender} • {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
                <div 
                  className={`px-4 py-2 rounded-2xl max-w-[90%] break-words ${
                    isMe 
                      ? 'bg-blue-600 text-white rounded-br-sm' 
                      : 'bg-gray-800 text-gray-200 rounded-bl-sm'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 bg-gray-950 shrink-0">
        <form onSubmit={handleSubmit} className="relative flex items-center">
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Send a message..."
            className="w-full bg-gray-800 border border-gray-700 text-white text-sm rounded-full py-3 pl-4 pr-12 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
          />
          <button 
            type="submit"
            disabled={!text.trim()}
            className="absolute right-2 p-2 bg-blue-600 text-white rounded-full disabled:opacity-50 disabled:bg-gray-600 transition-colors hover:bg-blue-700"
          >
            <Send size={16} className="-ml-0.5" />
          </button>
        </form>
      </div>
    </div>
  );
};

export default Chat;
