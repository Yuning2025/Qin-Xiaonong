
import React, { useState, useEffect, useRef } from 'react';
import { Layout } from './components/Layout';
import { Welcome } from './views/Welcome';
import { Login } from './views/Login';
import { Register } from './views/Register';
import { Dashboard } from './views/Dashboard';
import { Diagnosis } from './views/Diagnosis';
import { Assistant } from './views/Assistant';
import { Data } from './views/Data';
import { Profile } from './views/Profile';
import { History } from './views/History';
import { AppView, CropType, ChatSession } from './types';
import { fetchChatSessions, saveChatSession } from './services/api';

const App: React.FC = () => {
  const [view, setView] = useState<AppView>('welcome');
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [selectedCrop, setSelectedCrop] = useState<CropType | null>(null);
  const [chatSessions, setChatSessions] = useState<ChatSession[]>([]);
  const [activeSession, setActiveSession] = useState<ChatSession | null>(null);
  const [assistantInitialMsg, setAssistantInitialMsg] = useState<string | undefined>();

  const handleStart = () => setView('login');
  const storageKey = 'qxn_user_session';
  const sessionTtlMs = 1 * 60 * 1000;
  const lastActivityRef = useRef(0);
  
  const handleLogin = (email: string) => {
    setUserEmail(email);
    try {
      localStorage.setItem(
        storageKey,
        JSON.stringify({ email, timestamp: Date.now() })
      );
    } catch {
      // ignore storage errors
    }
    setView('dashboard');
  };

  const handleLogout = () => {
    setUserEmail(null);
    try {
      localStorage.removeItem(storageKey);
    } catch {
      // ignore storage errors
    }
    setSelectedCrop(null);
    setChatSessions([]);
    setActiveSession(null);
    setView('welcome');
  };

  const handleOpenAssistant = (msg?: string, session?: ChatSession) => {
    setAssistantInitialMsg(msg);
    setActiveSession(session || null);
    setView('assistant');
  };

  const handleSaveChat = (session: ChatSession) => {
    setChatSessions(prev => {
      const exists = prev.find(s => s.id === session.id);
      if (exists) {
        return prev.map(s => s.id === session.id ? session : s);
      }
      return [session, ...prev].slice(0, 20);
    });
    if (userEmail) {
      saveChatSession(userEmail, session).catch((err) => {
        console.error('Failed to save session', err);
      });
    }
  };

  useEffect(() => {
    if (!userEmail) return;
    fetchChatSessions(userEmail)
      .then((sessions) => setChatSessions(sessions))
      .catch((err) => {
        console.error('Failed to load sessions', err);
        setChatSessions([]);
      });
  }, [userEmail]);

  useEffect(() => {
    if (!userEmail) return;
    const bumpSession = () => {
      const now = Date.now();
      if (now - lastActivityRef.current < 5000) return;
      lastActivityRef.current = now;
      try {
        localStorage.setItem(
          storageKey,
          JSON.stringify({ email: userEmail, timestamp: now })
        );
      } catch {
        // ignore storage errors
      }
    };
    const handler = () => bumpSession();
    window.addEventListener('click', handler);
    window.addEventListener('keydown', handler);
    window.addEventListener('touchstart', handler);
    window.addEventListener('scroll', handler, { passive: true });
    return () => {
      window.removeEventListener('click', handler);
      window.removeEventListener('keydown', handler);
      window.removeEventListener('touchstart', handler);
      window.removeEventListener('scroll', handler);
    };
  }, [userEmail]);

  useEffect(() => {
    try {
      const storedSession = localStorage.getItem(storageKey);
      if (!storedSession) return;
      const parsed = JSON.parse(storedSession) as { email?: string; timestamp?: number };
      if (!parsed?.email || !parsed?.timestamp) return;
      if (Date.now() - parsed.timestamp > sessionTtlMs) {
        localStorage.removeItem(storageKey);
        return;
      }
      setUserEmail(parsed.email);
      setView('dashboard');
    } catch {
      // ignore storage errors
    }
  }, []);

  const renderView = () => {
    switch (view) {
      case 'welcome':
        return <Welcome onStart={handleStart} />;
      case 'login':
        return (
          <Login
            onLogin={handleLogin}
            onRegister={() => setView('register')}
            onBack={() => setView('welcome')}
          />
        );
      case 'register':
        return (
          <Register
            onBack={() => setView('login')}
            onRegistered={handleLogin}
          />
        );
      case 'dashboard':
        return (
          <Dashboard 
            userEmail={userEmail || 'User'} 
            onStartDiagnosis={() => setView('diagnosis')}
            onOpenAssistant={() => handleOpenAssistant()}
            onOpenData={() => setView('data')}
            onOpenProfile={() => setView('profile')}
            onLogout={handleLogout}
          />
        );
      case 'diagnosis':
        return <Diagnosis 
          onBack={() => setView('dashboard')} 
          onOpenAssistant={(msg) => handleOpenAssistant(msg)}
          userEmail={userEmail}
        />;
      case 'assistant':
        return <Assistant 
          onBack={() => setView('dashboard')} 
          initialMessage={assistantInitialMsg}
          session={activeSession}
          onSaveSession={handleSaveChat}
          onOpenHistory={() => setView('history')}
          userEmail={userEmail}
        />;
      case 'data':
        return <Data 
          selectedCrop={selectedCrop}
          onSelectCrop={setSelectedCrop}
          chatSessions={chatSessions}
          onBack={() => setView('dashboard')} 
          onGoToHistory={() => setView('history')}
          onSelectSession={(session) => handleOpenAssistant(undefined, session)}
        />;
      case 'history':
        return <History 
          sessions={chatSessions}
          onBack={() => setView('assistant')}
          onSelectSession={(session) => handleOpenAssistant(undefined, session)}
        />;
      case 'profile':
        return <Profile 
          email={userEmail || ''} 
          onLogout={handleLogout} 
          onBack={() => setView('dashboard')} 
          onViewHistory={() => setView('history')}
        />;
      default:
        return <Welcome onStart={handleStart} />;
    }
  };

  return <Layout>{renderView()}</Layout>;
};

export default App;
