import React, { createContext, useEffect, useState, useRef, useCallback } from 'react';
import Peer from 'peerjs';

export const RoomContext = createContext();

export const RoomProvider = ({ children }) => {
  const [peer, setPeer] = useState(null);
  const [peerId, setPeerId] = useState('');
  const [stream, setStream] = useState(null); // Local stream
  const [peers, setPeers] = useState({}); // remote peers { peerId: { stream, call } }
  const [messages, setMessages] = useState([]);
  
  // Maps peer ID to data channel connection
  const connections = useRef({});

  // Initialize Local Stream
  const initUserMedia = async () => {
    try {
      const localStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      setStream(localStream);
      return localStream;
    } catch (error) {
      console.error('Failed to get local stream', error);
      // Fallback: try audio only, or empty stream if user denies
    }
  };

  useEffect(() => {
    // 1. Getting local mediastream upon mount
    initUserMedia();

    // 2. Initialize PeerJS connection to their public server
    const me = new Peer(undefined, {
      host: '0.peerjs.com',
      port: 443,
      secure: true,
    });
    
    me.on('open', (id) => {
      setPeerId(id);
    });

    setPeer(me);

    return () => {
      // unmount cleanup
      me.disconnect();
      me.destroy();
    };
  }, []);

  // When 'peer' is set AND we have a stream, we setup listeners
  useEffect(() => {
    if (!peer || !stream) return;

    peer.on('call', (call) => {
      call.answer(stream); // Answer the call with our stream

      call.on('stream', (peerStream) => {
        setPeers((prev) => ({
          ...prev,
          [call.peer]: {
            stream: peerStream,
            call,
          },
        }));
      });

      call.on('close', () => {
        removePeer(call.peer);
      });
    });

    // Handle incoming data connections (for chat)
    peer.on('connection', (conn) => {
      setupConnectionListeners(conn);
    });

  }, [peer, stream]);

  const removePeer = (peerId) => {
    setPeers((prev) => {
      const updated = { ...prev };
      delete updated[peerId];
      return updated;
    });
    if (connections.current[peerId]) {
      connections.current[peerId].close();
      delete connections.current[peerId];
    }
  };

  const setupConnectionListeners = (conn) => {
    connections.current[conn.peer] = conn;
    
    conn.on('data', (data) => {
      const parsedData = JSON.parse(data);
      if (parsedData.type === 'chat') {
        setMessages((prev) => [...prev, parsedData.payload]);
      }
    });

    conn.on('close', () => {
      removePeer(conn.peer);
    });
  };

  const joinRoom = (roomId) => {
    if (!peer || !stream) return;

    try {
      // Connect data channel
      const conn = peer.connect(roomId);
      conn.on('open', () => {
        setupConnectionListeners(conn);
      });

      // Connect media channel
      const call = peer.call(roomId, stream);
      call.on('stream', (peerStream) => {
        setPeers((prev) => ({
          ...prev,
          [roomId]: {
             stream: peerStream,
             call
          }
        }));
      });

      call.on('close', () => {
        removePeer(roomId);
      });
    } catch (err) {
      console.error("Failed to join room, invalid ID or connection error:", err);
    }
  };

  // Chat send function
  const sendMessage = (text, senderName = 'User') => {
    const payload = {
      type: 'chat',
      payload: { text, sender: senderName, timestamp: Date.now() }
    };
    const payloadStr = JSON.stringify(payload);
    
    // Add to local state
    setMessages((prev) => [...prev, payload.payload]);

    // Broadcast to all connected peers
    Object.values(connections.current).forEach((conn) => {
      if (conn.open) {
        conn.send(payloadStr);
      }
    });
  };
  
  // Media controls
  const toggleAudio = () => {
    if (stream) {
      const audioTrack = stream.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        return audioTrack.enabled;
      }
    }
    return false;
  };

  const toggleVideo = () => {
    if (stream) {
      const videoTrack = stream.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled;
        return videoTrack.enabled;
      }
    }
    return false;
  };

  const shareScreen = async () => {
    try {
      const screenStream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true });
      const screenTrack = screenStream.getTracks()[0];
      
      // replace video track for all peers
      Object.keys(peers).forEach(peerId => {
        const call = peers[peerId].call;
        const senders = call.peerConnection.getSenders();
        const sender = senders.find(s => s.track.kind === screenTrack.kind);
        if (sender) sender.replaceTrack(screenTrack);
      });

      // Update local view (optional, you could have a separate state for screen share)
      // For simplicity, let's keep the stream state tracking the active tracks
      const newStream = new MediaStream([screenTrack, stream.getAudioTracks()[0]]);
      setStream(newStream);

      screenTrack.onended = () => {
        // revert to camera
        stopScreenShare();
      };
    } catch (err) {
      console.error('Failed to share screen', err);
    }
  };

  const stopScreenShare = () => {
    initUserMedia().then(newStream => {
      const videoTrack = newStream.getVideoTracks()[0];
      Object.keys(peers).forEach(peerId => {
        const call = peers[peerId].call;
        const senders = call.peerConnection.getSenders();
        const sender = senders.find(s => s.track.kind === videoTrack.kind);
        if (sender) sender.replaceTrack(videoTrack);
      });
    });
  };

  return (
    <RoomContext.Provider 
      value={{ 
        peer,
        peerId,
        stream, 
        peers, 
        messages, 
        joinRoom, 
        sendMessage,
        toggleAudio,
        toggleVideo,
        shareScreen
      }}
    >
      {children}
    </RoomContext.Provider>
  );
};
