import React, { useState, useEffect } from 'react';
import { Plus, User, Search, LogOut } from 'lucide-react';
import { ChatSession } from '../types';
import { getContacts, addContact } from '../services/storageService';

interface ChatListProps {
  currentUserId: string;
  activeContactId: string | null;
  onSelectContact: (contactId: string) => void;
  onLogout: () => void;
}

const ChatList: React.FC<ChatListProps> = ({
  currentUserId,
  activeContactId,
  onSelectContact,
  onLogout,
}) => {
  const [contacts, setContacts] = useState<ChatSession[]>([]);
  const [newContactId, setNewContactId] = useState('');
  const [showAddInput, setShowAddInput] = useState(false);

  const loadContacts = () => {
    setContacts(getContacts(currentUserId));
  };

  useEffect(() => {
    loadContacts();
    // Poll for new contacts/last message updates
    const interval = setInterval(loadContacts, 2000);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUserId]);

  const handleAddContact = (e: React.FormEvent) => {
    e.preventDefault();
    if (newContactId.trim()) {
      addContact(currentUserId, newContactId.trim());
      onSelectContact(newContactId.trim());
      setNewContactId('');
      setShowAddInput(false);
      loadContacts();
    }
  };

  return (
    <div className="flex flex-col h-full bg-white border-r border-slate-200 w-full md:w-80 flex-shrink-0">
      <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
        <div>
          <h2 className="font-bold text-lg text-slate-800">Chats</h2>
          <p className="text-xs text-blue-600 font-medium">Logged in as: {currentUserId}</p>
        </div>
        <button onClick={onLogout} className="p-2 text-slate-400 hover:text-red-500 transition-colors" title="Logout">
            <LogOut className="w-5 h-5" />
        </button>
      </div>

      <div className="p-4 pb-0">
        {!showAddInput ? (
          <button
            onClick={() => setShowAddInput(true)}
            className="w-full flex items-center justify-center space-x-2 py-2 px-4 border border-dashed border-slate-300 rounded-lg text-slate-500 hover:border-blue-500 hover:text-blue-600 transition-all text-sm font-medium"
          >
            <Plus className="w-4 h-4" />
            <span>New Chat</span>
          </button>
        ) : (
          <form onSubmit={handleAddContact} className="relative">
            <input
              type="text"
              value={newContactId}
              onChange={(e) => setNewContactId(e.target.value)}
              placeholder="Enter User ID..."
              autoFocus
              className="w-full py-2 pl-9 pr-4 bg-slate-100 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          </form>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        {contacts.length === 0 ? (
          <div className="text-center py-10 text-slate-400 text-sm">
            <p>No active chats.</p>
            <p>Add a User ID to start.</p>
          </div>
        ) : (
          contacts.map((chat) => (
            <button
              key={chat.contactId}
              onClick={() => onSelectContact(chat.contactId)}
              className={`w-full flex items-center space-x-3 p-3 rounded-xl transition-all ${
                activeContactId === chat.contactId
                  ? 'bg-blue-50 ring-1 ring-blue-200'
                  : 'hover:bg-slate-50'
              }`}
            >
              <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-semibold shadow-sm ${
                  activeContactId === chat.contactId ? 'bg-blue-500' : 'bg-slate-400'
              }`}>
                {chat.contactId.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 text-left min-w-0">
                <div className="flex justify-between items-baseline">
                  <p className={`font-medium truncate ${activeContactId === chat.contactId ? 'text-blue-900' : 'text-slate-900'}`}>
                    {chat.contactId}
                  </p>
                  {chat.lastMessage && (
                    <span className="text-[10px] text-slate-400">
                      {new Date(chat.lastMessage.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500 truncate">
                  {chat.lastMessage ? chat.lastMessage.text : <span className="italic opacity-50">New conversation</span>}
                </p>
              </div>
            </button>
          ))
        )}
      </div>
    </div>
  );
};

export default ChatList;