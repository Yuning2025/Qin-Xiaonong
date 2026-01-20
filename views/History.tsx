
import React from 'react';
import { GlassCard } from '../components/GlassCard';
import { ChatSession } from '../types';

interface HistoryProps {
  sessions: ChatSession[];
  onBack: () => void;
  onSelectSession: (session: ChatSession) => void;
}

export const History: React.FC<HistoryProps> = ({ sessions, onBack, onSelectSession }) => {
  return (
    <div className="flex-1 flex flex-col p-6 overflow-y-auto animate-in fade-in duration-500 pb-12">
      <header className="flex items-center justify-between mb-10">
        <button onClick={onBack} className="size-11 flex items-center justify-center rounded-full bg-white/5 border border-white/5 hover:bg-white/10 transition-colors">
          <span className="material-symbols-outlined">arrow_back</span>
        </button>
        <div className="flex flex-col items-center">
          <h2 className="font-black tracking-[0.2em] uppercase text-white/90">问答历史记录</h2>
          <span className="text-[9px] font-mono text-white/30 tracking-widest uppercase mt-0.5">Archive Management</span>
        </div>
        <div className="size-11"></div>
      </header>

      {sessions.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center opacity-30 gap-6 mt-20">
          <div className="size-24 rounded-full border border-dashed border-white/20 flex items-center justify-center">
            <span className="material-symbols-outlined text-6xl">history_toggle_off</span>
          </div>
          <div className="text-center">
            <p className="text-base font-bold text-white mb-1">暂无对话历史</p>
            <p className="text-xs">开启您的第一场 AI 农技咨询吧</p>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="flex items-center gap-2 px-1">
            <div className="w-1 h-3 bg-primary rounded-full"></div>
            <p className="text-[10px] text-white/40 uppercase tracking-[0.25em] font-black">Memory Nodes</p>
          </div>
          
          <div className="space-y-3">
            {sessions.map((session) => (
              <button 
                key={session.id}
                onClick={() => onSelectSession(session)}
                className="w-full text-left group transition-all active:scale-[0.98] outline-none"
              >
                <GlassCard className="p-5 flex items-center gap-4 hover:border-primary/40 transition-all border-white/5 group-hover:bg-primary/5">
                  <div className="size-14 rounded-2xl bg-primary/10 flex items-center justify-center text-primary group-hover:scale-105 transition-transform border border-primary/20">
                    <span className="material-symbols-outlined text-3xl">forum</span>
                  </div>
                  <div className="flex-1 overflow-hidden">
                    <h4 className="font-bold text-white truncate mb-1 text-base group-hover:text-primary transition-colors">{session.title}</h4>
                    <div className="flex items-center gap-3 text-[10px] text-white/30 uppercase font-mono tracking-tighter">
                      <span className="flex items-center gap-1">
                        <span className="material-symbols-outlined text-[12px]">calendar_today</span>
                        {new Date(session.timestamp).toLocaleDateString()}
                      </span>
                      <span className="flex items-center gap-1">
                        <span className="material-symbols-outlined text-[12px]">message</span>
                        {session.messages.length} 轮对话
                      </span>
                    </div>
                  </div>
                  <div className="size-10 flex items-center justify-center rounded-full bg-white/5 opacity-0 group-hover:opacity-100 transition-all">
                    <span className="material-symbols-outlined text-primary">arrow_forward_ios</span>
                  </div>
                </GlassCard>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Technical Footer */}
      <div className="mt-16 text-center">
        <div className="inline-flex items-center gap-4 px-6 py-2 glass-card rounded-full border-white/5">
          <div className="flex items-center gap-1">
            <div className="size-1 bg-primary rounded-full animate-pulse"></div>
            <span className="text-[8px] text-white/30 font-mono tracking-widest uppercase">Storage: Syncing</span>
          </div>
          <div className="w-px h-3 bg-white/10"></div>
          <span className="text-[8px] text-white/30 font-mono tracking-widest uppercase">Security Level: 03</span>
        </div>
      </div>
    </div>
  );
};
