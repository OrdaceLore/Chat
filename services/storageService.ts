import { Message, ChatSession } from '../types';

const STORAGE_KEY_MESSAGES = 'nexus_chat_messages';
const STORAGE_KEY_CONTACTS = 'nexus_chat_contacts_'; // + uid

// Helper to generate ID
const generateId = (): string => Math.random().toString(36).substr(2, 9);

export const sendMessage = (senderId: string, receiverId: string, text: string, isAiGenerated: boolean = false): Message => {
  const messages = getAllMessages();
  const newMessage: Message = {
    id: generateId(),
    senderId,
    receiverId,
    text,
    timestamp: Date.now(),
    isAiGenerated,
  };
  
  messages.push(newMessage);
  localStorage.setItem(STORAGE_KEY_MESSAGES, JSON.stringify(messages));
  
  // Ensure contact exists for both parties
  addContact(senderId, receiverId);
  addContact(receiverId, senderId);

  return newMessage;
};

export const getConversation = (user1: string, user2: string): Message[] => {
  const messages = getAllMessages();
  return messages
    .filter(m => 
      (m.senderId === user1 && m.receiverId === user2) || 
      (m.senderId === user2 && m.receiverId === user1)
    )
    .sort((a, b) => a.timestamp - b.timestamp);
};

export const getContacts = (currentUserId: string): ChatSession[] => {
  const storedContacts = localStorage.getItem(STORAGE_KEY_CONTACTS + currentUserId);
  const contactIds: string[] = storedContacts ? JSON.parse(storedContacts) : [];
  
  const messages = getAllMessages();
  
  return contactIds.map(contactId => {
    // Find last message
    const conversation = messages
      .filter(m => 
        (m.senderId === currentUserId && m.receiverId === contactId) || 
        (m.senderId === contactId && m.receiverId === currentUserId)
      )
      .sort((a, b) => b.timestamp - a.timestamp);

    return {
      contactId,
      lastMessage: conversation[0] || null,
      unreadCount: 0 // Simplified for demo
    };
  }).sort((a, b) => (b.lastMessage?.timestamp || 0) - (a.lastMessage?.timestamp || 0));
};

export const addContact = (currentUserId: string, contactId: string): void => {
  const storedContacts = localStorage.getItem(STORAGE_KEY_CONTACTS + currentUserId);
  let contactIds: string[] = storedContacts ? JSON.parse(storedContacts) : [];
  
  if (!contactIds.includes(contactId) && contactId !== currentUserId) {
    contactIds.push(contactId);
    localStorage.setItem(STORAGE_KEY_CONTACTS + currentUserId, JSON.stringify(contactIds));
  }
};

const getAllMessages = (): Message[] => {
  const stored = localStorage.getItem(STORAGE_KEY_MESSAGES);
  return stored ? JSON.parse(stored) : [];
};

export const clearData = () => {
  localStorage.removeItem(STORAGE_KEY_MESSAGES);
};