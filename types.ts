export interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  text: string;
  timestamp: number;
  isAiGenerated?: boolean;
}

export interface User {
  uid: string;
  displayName?: string;
  isOnline: boolean;
}

export interface ChatSession {
  contactId: string;
  lastMessage: Message | null;
  unreadCount: number;
}

export enum ViewState {
  LOGIN = 'LOGIN',
  CHAT_LIST = 'CHAT_LIST',
  CHAT_ROOM = 'CHAT_ROOM',
}