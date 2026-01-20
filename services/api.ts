import { ChatMessage, ChatSession } from '../types';

const API_BASE = import.meta.env.VITE_API_BASE || '';

const request = async (path: string, options: RequestInit) => {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(errorText || 'Request failed');
  }

  return response.json();
};

export const diagnosePlant = async (imageBase64: string, email?: string) => {
  const data = await request('/api/diagnose', {
    method: 'POST',
    body: JSON.stringify({ imageBase64, email }),
  });
  return data.diagnosis;
};

export const queryGraphRag = async (
  query: string,
  method?: string,
  responseType?: string
) => {
  const data = await request('/api/graphrag/query', {
    method: 'POST',
    body: JSON.stringify({ query, method, responseType }),
  });
  return data as { found: boolean; answer: string };
};

export const fetchChatSessions = async (email: string) => {
  const data = await request(`/api/sessions?email=${encodeURIComponent(email)}`, {
    method: 'GET',
  });
  return (data.sessions || []) as ChatSession[];
};

export const saveChatSession = async (email: string, session: ChatSession) => {
  await request('/api/sessions', {
    method: 'POST',
    body: JSON.stringify({ email, session }),
  });
};

export const registerUser = async (payload: {
  email: string;
  name: string;
  password: string;
}) => {
  await request('/api/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
};

export const loginUser = async (payload: {
  email: string;
  password: string;
}) => {
  const data = await request('/api/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return data.email as string;
};

export const requestAiAnswer = async (payload: {
  email: string;
  message: string;
  history: ChatMessage[];
}) => {
  const data = await request('/api/ai/answer', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return data as { text: string; remaining: number };
};

export const fetchAiRemaining = async (email: string) => {
  const data = await request(`/api/ai/remaining?email=${encodeURIComponent(email)}`, {
    method: 'GET',
  });
  return data.remaining as number;
};
