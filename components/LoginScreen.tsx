import React, { useState } from 'react';
import { MessageSquare, ArrowRight } from 'lucide-react';

interface LoginScreenProps {
  onLogin: (uid: string) => void;
}

const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin }) => {
  const [uid, setUid] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (uid.trim()) {
      onLogin(uid.trim());
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 to-slate-800 p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl p-8 space-y-8">
        <div className="text-center space-y-2">
          <div className="mx-auto w-16 h-16 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/30">
            <MessageSquare className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-slate-900">Nexus Chat</h1>
          <p className="text-slate-500">Enter a unique ID to start messaging.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label htmlFor="uid" className="text-sm font-medium text-slate-700">
              Your User ID
            </label>
            <input
              id="uid"
              type="text"
              value={uid}
              onChange={(e) => setUid(e.target.value)}
              placeholder="e.g. alice_01"
              className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all outline-none text-slate-800 placeholder:text-slate-400"
              autoFocus
            />
          </div>

          <button
            type="submit"
            disabled={!uid.trim()}
            className="w-full flex items-center justify-center space-x-2 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-semibold py-3 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span>Continue</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        </form>
        
        <div className="text-center text-xs text-slate-400">
            <p>Tip: Open this app in two different tabs (Incognito works best) and login with different IDs to test real-time chat.</p>
        </div>
      </div>
    </div>
  );
};

export default LoginScreen;