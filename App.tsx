
import React, { useState, useEffect } from 'react';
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
  
  const handleLogin = (email: string) => {
    setUserEmail(email);
    setView('dashboard');
  };

  const handleLogout = () => {
    setUserEmail(null);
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
            onRegistered={(email) => {
              setUserEmail(email);
              setView('dashboard');
            }}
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
