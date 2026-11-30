export interface Email {
  id: string;
  from: string;
  fromName: string;
  subject: string;
  body: string;
  timestamp: number;
  read: boolean;
  avatarColor?: string;
  hasAttachments?: boolean;
}

export interface ChatRoom {
  id: string;
  name: string;
  lastMessage: string;
  timestamp: number;
  unreadCount: number;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  text: string;
  timestamp: number;
  isMe: boolean;
}

export type ToastType = 'success' | 'error' | 'info' | 'warning';

export interface Toast {
  id: string;
  type: ToastType;
  title: string;
  message: string;
}

export type Theme = 'light' | 'dark';