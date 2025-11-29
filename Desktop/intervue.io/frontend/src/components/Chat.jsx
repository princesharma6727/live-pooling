import { useState, useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';

function Chat({ pollId, role, studentName }) {
  const { socket } = useSelector((state) => state.socket);
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [activeTab, setActiveTab] = useState('chat');
  const [participants, setParticipants] = useState([]);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (!socket) return;

    socket.on('chat_message', (data) => {
      setMessages((prev) => [...prev, data]);
    });

    socket.on('participants_update', (data) => {
      setParticipants(data.participants || []);
    });

    return () => {
      socket.off('chat_message');
      socket.off('participants_update');
    };
  }, [socket]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!inputMessage.trim() || !socket) return;

    const messageData = {
      pollId,
      message: inputMessage,
      sender: role === 'teacher' ? 'Teacher' : studentName,
      role,
      timestamp: new Date().toISOString(),
    };

    socket.emit('chat_message', messageData);
    setInputMessage('');
  };

  const handleKickStudent = (socketId) => {
    if (role === 'teacher' && socket) {
      socket.emit('kick_student', { pollId, socketId });
    }
  };

  return (
    <div className="fixed bottom-24 right-6 w-96 bg-white/95 backdrop-blur-sm rounded-2xl shadow-large border border-white/20 flex flex-col h-[500px]">
      {/* Tabs */}
      <div className="flex border-b border-gray-light">
        <button
          onClick={() => setActiveTab('chat')}
          className={`flex-1 py-3 px-4 text-center font-medium ${
            activeTab === 'chat'
              ? 'text-primary-light border-b-2 border-primary-light'
              : 'text-gray-DEFAULT hover:text-primary-light'
          }`}
        >
          Chat
        </button>
        {role === 'teacher' && (
          <button
            onClick={() => setActiveTab('participants')}
            className={`flex-1 py-3 px-4 text-center font-medium ${
              activeTab === 'participants'
                ? 'text-primary-light border-b-2 border-primary-light'
                : 'text-gray-DEFAULT hover:text-primary-light'
            }`}
          >
            Participants
          </button>
        )}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4">
        {activeTab === 'chat' ? (
          <div className="space-y-3">
            {messages.length === 0 ? (
              <p className="text-gray-DEFAULT text-center py-8">No messages yet. Start the conversation!</p>
            ) : (
              messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex ${msg.role === role ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[80%] rounded-lg p-3 ${
                      msg.role === role
                        ? 'bg-primary-light text-white'
                        : 'bg-gray-light text-gray-DEFAULT'
                    }`}
                  >
                    <div className="text-xs font-semibold mb-1">
                      {msg.sender}
                    </div>
                    <div>{msg.message}</div>
                  </div>
                </div>
              ))
            )}
            <div ref={messagesEndRef} />
          </div>
        ) : (
          <div>
            <h3 className="font-semibold mb-4">Participants</h3>
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-light">
                  <th className="text-left py-2">Name</th>
                  <th className="text-left py-2">Action</th>
                </tr>
              </thead>
              <tbody>
                {participants.map((p, idx) => (
                  <tr key={idx} className="border-b border-gray-light">
                    <td className="py-2">{p.name}</td>
                    <td className="py-2">
                      <button
                        onClick={() => handleKickStudent(p.socketId)}
                        className="text-blue-500 hover:text-blue-700 text-sm"
                      >
                        Kick out
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Input */}
      {activeTab === 'chat' && (
        <form onSubmit={handleSendMessage} className="border-t border-gray-light p-4">
          <div className="flex gap-2">
            <input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              placeholder="Type a message..."
              className="flex-1 px-4 py-2 border border-gray-light rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-light"
            />
            <button
              type="submit"
              className="bg-gradient-to-r from-primary-DEFAULT to-primary-dark text-white px-6 py-2 rounded-xl hover:shadow-glow transform hover:scale-105 transition-all duration-200"
            >
              Send
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

export default Chat;


