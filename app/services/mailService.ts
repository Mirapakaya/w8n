import { Email } from '../types';
import { api } from './api';

export interface MailTmAccount {
  id: string;
  address: string;
  token: string;
  password?: string;
}

export const getDomains = async (): Promise<string[]> => {
  // Deprecated: Backend handles domain selection
  return ['temp-mail.org']; 
};

export const generatePassword = (): string => {
  return Math.random().toString(36).slice(-10) + Math.random().toString(36).slice(-10);
};

export const createAccount = async (address?: string, password?: string): Promise<MailTmAccount> => {
  const res = await api.fetch('/api/burner-mail/create', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({})
  });
  
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || 'Failed to create account');
  }
  
  const data = await res.json();
  return {
    id: data.sessionRef,
    address: data.email,
    token: data.sessionRef, // We use sessionRef as token
    password: ''
  };
};

export const getMessages = async (token: string): Promise<Email[]> => {
  try {
    const res = await api.fetch(`/api/burner-mail/${token}/inbox`, {
      method: 'GET'
    });
    
    if (!res.ok) return [];
    
    const data = await res.json();
    
    return data.map((msg: any) => ({
      id: msg.id,
      from: msg.from.address || msg.from,
      fromName: msg.from.name || (msg.from.address ? msg.from.address.split('@')[0] : msg.from),
      subject: msg.subject || '(No Subject)',
      body: msg.intro || 'No preview available',
      timestamp: new Date(msg.createdAt).getTime(),
      read: msg.seen,
      hasAttachments: msg.hasAttachments
    }));
  } catch (e) {
    console.error("Fetch messages failed", e);
    throw e;
  }
};

export const getMessageDetails = async (token: string, id: string): Promise<any> => {
    const res = await api.fetch(`/api/burner-mail/${token}/message/${id}`, {
        method: 'GET'
    });
    if (!res.ok) throw new Error('Failed to load message');
    return res.json();
}
