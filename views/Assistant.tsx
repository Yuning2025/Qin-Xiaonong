
import React, { useState, useEffect, useRef } from 'react';
import { fetchAiRemaining, queryGraphRag, requestAiAnswer } from '../services/api';
import { GlassCard } from '../components/GlassCard';
import { Modal } from '../components/Modal';
import { ChatMessage, ChatSession } from '../types';

interface AssistantProps {
  onBack: () => void;
  initialMessage?: string;
  session?: ChatSession | null;
  onSaveSession?: (session: ChatSession) => void;
  onOpenHistory?: () => void;
  userEmail?: string | null;
}

export const Assistant: React.FC<AssistantProps> = ({ 
  onBack, 
  initialMessage, 
  session, 
  onSaveSession,
  onOpenHistory,
  userEmail
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>(
    session?.messages || [
      { role: 'model', text: '你好！我是秦小农智慧助手。您可以询问我任何农技问题，我已为您加载了全维度的农业知识图谱。' }
    ]
  );
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const sessionIdRef = useRef(session?.id || Date.now().toString());
  const [showAiConsent, setShowAiConsent] = useState(false);
  const [pendingAi, setPendingAi] = useState<{
    message: string;
    baseMessages: ChatMessage[];
  } | null>(null);
  const [aiRemaining, setAiRemaining] = useState<number | null>(null);
  const [aiLastStatus, setAiLastStatus] = useState<'success' | 'error' | null>(null);
  const streamTimerRef = useRef<number | null>(null);
  const [ttsSupported, setTtsSupported] = useState(false);
  const [speakingIndex, setSpeakingIndex] = useState<number | null>(null);

  useEffect(() => {
    // Only auto-send if there's an initial message and we're NOT resuming a session
    if (initialMessage && !session) {
      handleAutoSend(initialMessage);
    }
  }, [initialMessage]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  useEffect(() => {
    if (!userEmail) return;
    fetchAiRemaining(userEmail)
      .then((remaining) => setAiRemaining(remaining))
      .catch((err) => {
        console.error('Failed to load AI remaining', err);
      });
  }, [userEmail]);

  useEffect(() => {
    setTtsSupported(typeof window !== 'undefined' && 'speechSynthesis' in window);
  }, []);

  const stopStreaming = () => {
    if (streamTimerRef.current !== null) {
      window.clearInterval(streamTimerRef.current);
      streamTimerRef.current = null;
    }
  };

  const stopSpeaking = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    setSpeakingIndex(null);
  };

  const speakText = (text: string, index: number) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (!text.trim()) return;
    if (speakingIndex === index) {
      stopSpeaking();
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'zh-CN';
    utterance.rate = 1;
    utterance.onend = () => setSpeakingIndex(null);
    utterance.onerror = () => setSpeakingIndex(null);
    setSpeakingIndex(index);
    window.speechSynthesis.speak(utterance);
  };

  const normalizeAiText = (text: string) => {
    return (text || '')
      .replace(/\*\*/g, '')
      .replace(/\r/g, '')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  };

  const saveSession = (finalMessages: ChatMessage[], titleSeed: string) => {
    if (onSaveSession) {
      onSaveSession({
        id: sessionIdRef.current,
        title: titleSeed.slice(0, 20) + (titleSeed.length > 20 ? '...' : ''),
        messages: finalMessages,
        timestamp: Date.now()
      });
    }
  };

  const streamText = (fullText: string, baseMessages: ChatMessage[], titleSeed: string) => {
    stopStreaming();
    const sanitized = fullText || '未获得结果';
    const initialMessages = [...baseMessages, { role: 'model', text: '' }];
    setMessages(initialMessages);
    let index = 0;
    const step = 1;
    streamTimerRef.current = window.setInterval(() => {
      index += step;
      setMessages((prev) => {
        const next = [...prev];
        const lastIndex = next.length - 1;
        if (lastIndex >= 0) {
          next[lastIndex] = { ...next[lastIndex], text: sanitized.slice(0, index) };
        }
        return next;
      });
      if (index >= sanitized.length) {
        stopStreaming();
        const finalMessages = [...baseMessages, { role: 'model', text: sanitized }];
        setMessages(finalMessages);
        saveSession(finalMessages, titleSeed);
        setLoading(false);
      }
    }, 20);
  };

  const handleGraphRag = async (msg: string, baseMessages: ChatMessage[]) => {
    try {
      const result = await queryGraphRag(msg, undefined, 'List of 7-12 Points');
      if (result.found && result.answer) {
        stopSpeaking();
        streamText(result.answer, baseMessages, msg);
        return;
      }

      setPendingAi({ message: msg, baseMessages });
      setShowAiConsent(true);
      setLoading(false);
    } catch (err) {
      console.error(err);
      streamText('当前图数据库查询失败，请稍后再试。', baseMessages, msg);
    }
  };

  const handleAutoSend = async (msg: string) => {
    const userMsg: ChatMessage = { role: 'user', text: msg };
    const baseMessages = [...messages, userMsg];
    setMessages(baseMessages);
    setLoading(true);
    stopSpeaking();
    try {
      await handleGraphRag(msg, baseMessages);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage = input.trim();
    const userMsgObj: ChatMessage = { role: 'user', text: userMessage };
    setInput('');
    const baseMessages = [...messages, userMsgObj];
    setMessages(baseMessages);
    setLoading(true);
    stopSpeaking();

    try {
      await handleGraphRag(userMessage, baseMessages);
    } catch (err) {
      console.error(err);
      streamText('对不起，核心算力调度异常，请稍后再试。', baseMessages, userMessage);
    }
  };

  const handleAiConsent = async (consent: boolean) => {
    if (!pendingAi) return;
    setShowAiConsent(false);
    stopSpeaking();
    if (!consent) {
      const finalMessages = [...pendingAi.baseMessages, { role: 'model', text: '未获得结果' }];
      setMessages(finalMessages);
      saveSession(finalMessages, pendingAi.message);
      setPendingAi(null);
      setLoading(false);
      return;
    }

    if (aiRemaining === 0) {
      streamText('AI 额度已用完，请明天再试。', pendingAi.baseMessages, pendingAi.message);
      setPendingAi(null);
      setLoading(false);
      return;
    }

    if (!userEmail) {
      const finalMessages = [...pendingAi.baseMessages, { role: 'model', text: '请先登录后再使用智能问答。' }];
      setMessages(finalMessages);
      saveSession(finalMessages, pendingAi.message);
      setPendingAi(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const result = await requestAiAnswer({
        email: userEmail,
        message: pendingAi.message,
        history: pendingAi.baseMessages,
      });
      setAiRemaining(result.remaining);
      setAiLastStatus('success');
      streamText(
        normalizeAiText(result.text || '未获得结果'),
        pendingAi.baseMessages,
        pendingAi.message
      );
    } catch (err) {
      const messageText = err instanceof Error ? err.message : 'AI 请求失败，请稍后再试。';
      if (messageText.includes('daily quota exceeded')) {
        setAiRemaining(0);
      }
      setAiLastStatus('error');
      streamText(normalizeAiText(messageText), pendingAi.baseMessages, pendingAi.message);
    } finally {
      setPendingAi(null);
    }
  };

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-background-dark relative overflow-hidden">
      {/* Sci-fi Decorative Background Layers */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_20%,rgba(56,255,20,0.08)_0%,transparent_50%)]"></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10"></div>
        <div className="absolute bottom-0 w-full h-32 bg-gradient-to-t from-primary/5 to-transparent"></div>
      </div>

      {/* Header */}
      <div className="relative z-30 flex items-center p-6 bg-background-dark/60 backdrop-blur-2xl border-b border-white/5">
        <button onClick={onBack} className="text-white p-2 bg-white/5 rounded-full hover:bg-white/10 transition-colors">
          <span className="material-symbols-outlined">arrow_back</span>
        </button>
        <div className="flex-1 flex flex-col items-center">
          <h2 className="text-xl font-black tracking-[0.25em] text-primary uppercase drop-shadow-[0_0_10px_rgba(56,255,20,0.5)]">AI 知识图谱问答</h2>
          <div className="flex items-center gap-2 mt-1">
            <span className="inline-block size-1.5 bg-primary rounded-full animate-pulse shadow-[0_0_8px_#38ff14]"></span>
            <span className="text-[9px] text-white/50 font-mono tracking-widest uppercase">Encryption: AES-256 Enabled</span>
          </div>
        </div>
        <button onClick={onOpenHistory} className="text-white/60 p-2 hover:text-primary transition-colors flex items-center gap-1">
          <span className="material-symbols-outlined">history</span>
        </button>
      </div>

      {/* Futuristic Mascot Container */}
      <div className="relative z-20 flex flex-col items-center pt-10 pb-6">
        <div className="relative">
          {/* Outer Glowing Ring */}
          <div className="absolute inset-[-15px] border border-primary/20 rounded-full animate-[spin_10s_linear_infinite]"></div>
          <div className="absolute inset-[-30px] border border-dashed border-primary/10 rounded-full animate-[spin_30s_linear_infinite_reverse]"></div>
          
          <div className="size-36 rounded-full glass-card flex items-center justify-center border-primary/40 relative z-10 bg-gradient-to-b from-primary/10 to-transparent">
            <span className="material-symbols-outlined text-7xl text-primary animate-[float_3s_infinite_ease-in-out] drop-shadow-[0_0_15px_rgba(56,255,20,0.8)]" style={{ fontVariationSettings: "'FILL' 1" }}>
              smart_toy
            </span>
          </div>

          {/* Data Nodes Decorator */}
          <div className="absolute top-0 -left-6 size-4 bg-primary rounded-full blur-[2px] opacity-40 animate-pulse"></div>
          <div className="absolute bottom-4 -right-8 size-3 bg-electric-blue rounded-full blur-[2px] opacity-40 animate-pulse [animation-delay:1s]"></div>
        </div>
        
        <div className="mt-6 flex flex-col items-center gap-1">
          <div className="flex gap-1.5">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="w-6 h-1 bg-primary/10 rounded-full overflow-hidden">
                <div className="h-full bg-primary animate-[progress_1.5s_infinite]" style={{ animationDelay: `${i * 0.15}s` }}></div>
              </div>
            ))}
          </div>
          <span className="text-[8px] text-white/30 font-mono tracking-[0.4em] uppercase mt-2">Neural Engine: Active</span>
        </div>
      </div>

      {/* Chat Interface */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-6 space-y-8 pb-10 relative z-10 scroll-smooth">
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-3 duration-500`}>
            <div className={`relative max-w-[88%] group ${
              msg.role === 'user' ? 'text-right' : 'text-left'
            }`}>
              {/* Message Header */}
              <div className={`text-[9px] font-mono text-white/30 uppercase tracking-widest mb-1.5 flex items-center gap-2 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                <span className="material-symbols-outlined text-[12px]">{msg.role === 'user' ? 'person' : 'terminal'}</span>
                {msg.role === 'user' ? 'User Identity' : 'AI Core Response'}
              </div>

              <div className={`relative px-6 py-4 rounded-2xl shadow-[0_10px_40px_rgba(0,0,0,0.3)] border transition-all ${
                msg.role === 'user' 
                ? 'bg-primary/10 border-primary/30 text-white rounded-tr-none' 
                : 'glass-card text-white/90 rounded-tl-none border-white/10 hover:border-primary/20'
              }`}>
                {/* Visual Corner Accents for Model Messages */}
                {msg.role === 'model' && (
                  <>
                    <div className="absolute top-0 left-0 w-3 h-3 border-t border-l border-primary/40 rounded-tl-2xl"></div>
                    <div className="absolute bottom-0 right-0 w-3 h-3 border-b border-r border-primary/40 rounded-br-2xl"></div>
                  </>
                )}
                
                <p className="text-sm leading-relaxed whitespace-pre-wrap font-medium">{msg.text}</p>
                
                {msg.role === 'model' && msg.text === '' && (
                  <div className="flex gap-2 py-3">
                    <div className="size-2 bg-primary rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                    <div className="size-2 bg-primary rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                    <div className="size-2 bg-primary rounded-full animate-bounce"></div>
                  </div>
                )}
              </div>

              {msg.role === 'model' && msg.text.trim() !== '' && ttsSupported && (
                <div className="mt-2 flex items-center gap-2 text-[10px] text-white/40">
                  <button
                    type="button"
                    onClick={() => speakText(msg.text, i)}
                    className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-white/70 hover:text-white hover:border-primary/30 transition-colors"
                    aria-pressed={speakingIndex === i}
                  >
                    <span className="material-symbols-outlined text-[14px]">
                      {speakingIndex === i ? 'stop' : 'volume_up'}
                    </span>
                    {speakingIndex === i ? '停止播放' : '播放语音'}
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
        
        {/* Specific Disclaimer Section */}
        <div className="relative p-6 mt-12 rounded-3xl overflow-hidden glass-card border-primary/10">
          <div className="absolute inset-0 bg-primary/5 pointer-events-none"></div>
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-3">
              <span className="material-symbols-outlined text-primary text-xl">verified_user</span>
              <h4 className="text-xs font-black text-white uppercase tracking-[0.2em]">免责声明与技术看板</h4>
            </div>
            <p className="text-[11px] text-white/50 leading-relaxed font-medium">
              本AI系统提供的农业技术咨询仅供参考，不代表绝对的操作准则。实际生产中请结合当地具体气候、土壤实测数据，并务必咨询线下认证农技专家。
            </p>
            <div className="mt-4 pt-4 border-t border-white/5 flex flex-wrap gap-x-6 gap-y-2">
              <div className="flex flex-col">
                <span className="text-[8px] text-white/20 uppercase font-mono">Core Engine</span>
                <span className="text-[10px] text-primary font-bold">DeepSeek</span>
              </div>
              <div className="flex flex-col">
                <span className="text-[8px] text-white/20 uppercase font-mono">Graph Tech</span>
                <span className="text-[10px] text-primary font-bold">GraphRag 图数据库</span>
              </div>
              <div className="flex flex-col">
                <span className="text-[8px] text-white/20 uppercase font-mono">Database</span>
                <span className="text-[10px] text-primary font-bold">V3-Agri Hybrid</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Futuristic Input Bar */}
      <div className="relative z-40 p-6 bg-background-dark/80 backdrop-blur-3xl border-t border-white/5">
        <form onSubmit={handleSend} className="relative max-w-2xl mx-auto group">
          {/* Enhanced Glow Backdrop */}
          <div className="absolute inset-0 bg-primary/5 rounded-full blur-2xl group-focus-within:bg-primary/15 transition-all duration-500"></div>
          
          <div className="relative flex items-center h-14">
            {/* Left Decorative Icon */}
            <div className="absolute left-5 flex items-center text-white/20 group-focus-within:text-primary transition-colors duration-300">
              <span className="material-symbols-outlined text-2xl">psychology</span>
            </div>

            <input 
              type="text" 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="询问作物病虫害、施肥方案或种植技术..."
              className="w-full h-full bg-white/5 border border-white/10 group-focus-within:border-primary/40 focus:ring-2 focus:ring-primary/20 rounded-full pl-14 pr-16 text-white text-sm placeholder:text-white/20 transition-all duration-300 outline-none"
              disabled={loading}
            />

            {/* Vertically Centered Right Send Button */}
            <button 
              type="submit"
              disabled={loading || !input.trim()}
              className="absolute right-1.5 top-1/2 -translate-y-1/2 size-11 rounded-full bg-primary flex items-center justify-center text-background-dark disabled:opacity-30 shadow-[0_0_20px_rgba(56,255,20,0.4)] transition-all active:scale-90 hover:scale-105"
            >
              <span className="material-symbols-outlined font-black text-2xl">send</span>
            </button>
          </div>
        </form>
        
        {/* Neural Pulse Text Decorator */}
        <div className="flex flex-col items-center mt-4">
          <p className="text-[9px] text-center text-white/20 tracking-[0.5em] font-mono uppercase">
            Neural Interface V3.0 • 秦小农智慧终端
          </p>
          {aiRemaining !== null && (
            <p className="mt-2 text-[10px] text-primary/80 font-semibold tracking-widest uppercase">
              AI Remaining Today: {aiRemaining}/3
            </p>
          )}
          {aiLastStatus && (
            <p className="mt-1 text-[9px] text-white/40 tracking-[0.3em] font-mono uppercase">
              DeepSeek Status: {aiLastStatus === 'success' ? 'OK' : 'ERROR'}
            </p>
          )}
          <div className="w-32 h-px bg-gradient-to-r from-transparent via-primary/20 to-transparent mt-1"></div>
        </div>
      </div>

      <Modal
        open={showAiConsent}
        onClose={() => handleAiConsent(false)}
        title="当前农业数据库中未获得查询，现在转为人工智能算力模型查询"
        subtitle="GraphRAG"
        primaryActionLabel={aiRemaining === 0 ? '额度已用完' : '同意'}
        secondaryActionLabel="取消"
        onPrimaryAction={() => handleAiConsent(true)}
        onSecondaryAction={() => handleAiConsent(false)}
        primaryDisabled={aiRemaining === 0}
      >
        <span className="text-primary font-semibold">提示：</span>
        <span>确认后将调用 AI 兜底回答。</span>
        <span className="text-primary font-semibold"> 每位用户每天仅有 3 次额度。</span>
        {aiRemaining !== null && (
          <span className="text-primary font-semibold"> 今日剩余 {aiRemaining} 次。</span>
        )}
        {aiRemaining === 0 && (
          <span className="text-white/60"> 额度已用完，将不会调用 AI。</span>
        )}
      </Modal>

      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-12px); }
        }
        @keyframes progress {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
        .scroll-smooth::-webkit-scrollbar {
          width: 4px;
        }
        .scroll-smooth::-webkit-scrollbar-thumb {
          background: rgba(56, 255, 20, 0.2);
          border-radius: 10px;
        }
      `}</style>
    </div>
  );
};
