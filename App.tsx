import React, { useState, useEffect } from 'react';
import LoginScreen from './components/LoginScreen';
import ChatList from './components/ChatList';
import ChatWindow from './components/ChatWindow';

const App: React.FC = () => {
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [activeContactId, setActiveContactId] = useState<string | null>(null);

  // On mount, check if user was logged in (optional persistence)
  // For now, we rely on session state
  
  const handleLogout = () => {
    setCurrentUserId(null);
    setActiveContactId(null);
  };

  if (!currentUserId) {
    return <LoginScreen onLogin={setCurrentUserId} />;
  }

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-100">
      {/* Sidebar - Hidden on mobile if chat is open */}
      <div className={`${activeContactId ? 'hidden md:flex' : 'flex'} w-full md:w-auto h-full`}>
        <ChatList
          currentUserId={currentUserId}
          activeContactId={activeContactId}
          onSelectContact={setActiveContactId}
          onLogout={handleLogout}
        />
      </div>

      {/* Chat Window - Full screen on mobile if open */}
      <div className={`${!activeContactId ? 'hidden md:flex' : 'flex'} flex-1 h-full bg-slate-200 items-center justify-center`}>
        {activeContactId ? (
          <ChatWindow
            currentUserId={currentUserId}
            targetUserId={activeContactId}
            onBack={() => setActiveContactId(null)}
          />
        ) : (
          <div className="hidden md:flex flex-col items-center text-slate-400 space-y-4">
            <div className="w-48 h-48 bg-slate-300/30 rounded-full flex items-center justify-center">
                <svg className="w-20 h-20 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"></path>
                </svg>
            </div>
            <p className="text-lg font-medium">Select a chat to start messaging</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default App;