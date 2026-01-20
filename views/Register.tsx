import React, { useState } from 'react';
import { GlassCard } from '../components/GlassCard';
import { registerUser } from '../services/api';

interface RegisterProps {
  onBack: () => void;
  onRegistered: (email: string) => void;
}

export const Register: React.FC<RegisterProps> = ({ onBack, onRegistered }) => {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !name || !password) {
      setError('请完整填写注册信息。');
      return;
    }
    if (password !== confirm) {
      setError('两次输入的密码不一致。');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      await registerUser({ email, name, password });
      onRegistered(email);
    } catch (err) {
      const message = err instanceof Error ? err.message : '注册失败，请稍后再试。';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col min-h-screen">
      <div className="flex items-center p-6 justify-between">
        <button
          onClick={onBack}
          className="text-white flex size-12 shrink-0 items-center justify-center rounded-full bg-white/5 hover:bg-white/10 cursor-pointer transition-colors"
        >
          <span className="material-symbols-outlined">arrow_back_ios_new</span>
        </button>
        <h2 className="text-white text-lg font-bold leading-tight tracking-widest flex-1 text-center pr-12">账号注册</h2>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center px-6 pb-12">
        <div className="mb-10 text-center">
          <div className="w-20 h-20 mx-auto mb-4 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/30 relative">
            <span className="material-symbols-outlined text-primary text-5xl">person_add</span>
            <div className="absolute -top-1 -right-1 w-3 h-3 bg-electric-blue rounded-full animate-pulse"></div>
          </div>
          <h1 className="text-3xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-white/60">
            加入秦小农
          </h1>
          <p className="text-white/40 text-sm mt-2 tracking-widest uppercase">Create Account</p>
        </div>

        <GlassCard className="w-full max-w-md p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="flex flex-col gap-2">
              <label className="text-xs font-medium text-electric-blue/80 uppercase tracking-widest px-1">姓名</label>
              <div className="relative group rounded-full overflow-hidden">
                <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
                  <span className="material-symbols-outlined text-white/40 text-xl group-focus-within:text-electric-blue transition-colors">badge</span>
                </div>
                <input
                  className="form-input block w-full pl-12 pr-4 py-4 bg-white/5 border border-electric-blue/30 rounded-full text-white placeholder:text-white/20 focus:border-electric-blue focus:ring-0 transition-all duration-300"
                  placeholder="请填写姓名"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-xs font-medium text-electric-blue/80 uppercase tracking-widest px-1">电子邮箱</label>
              <div className="relative group rounded-full overflow-hidden">
                <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
                  <span className="material-symbols-outlined text-white/40 text-xl group-focus-within:text-electric-blue transition-colors">mail</span>
                </div>
                <input
                  className="form-input block w-full pl-12 pr-4 py-4 bg-white/5 border border-electric-blue/30 rounded-full text-white placeholder:text-white/20 focus:border-electric-blue focus:ring-0 transition-all duration-300"
                  placeholder="example@qxn.com"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-xs font-medium text-electric-blue/80 uppercase tracking-widest px-1">密码</label>
              <div className="relative group rounded-full overflow-hidden">
                <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
                  <span className="material-symbols-outlined text-white/40 text-xl group-focus-within:text-electric-blue transition-colors">lock</span>
                </div>
                <input
                  className="form-input block w-full pl-12 pr-4 py-4 bg-white/5 border border-electric-blue/30 rounded-full text-white placeholder:text-white/20 focus:border-electric-blue focus:ring-0 transition-all duration-300"
                  placeholder="••••••••"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-xs font-medium text-electric-blue/80 uppercase tracking-widest px-1">确认密码</label>
              <div className="relative group rounded-full overflow-hidden">
                <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
                  <span className="material-symbols-outlined text-white/40 text-xl group-focus-within:text-electric-blue transition-colors">lock_reset</span>
                </div>
                <input
                  className="form-input block w-full pl-12 pr-4 py-4 bg-white/5 border border-electric-blue/30 rounded-full text-white placeholder:text-white/20 focus:border-electric-blue focus:ring-0 transition-all duration-300"
                  placeholder="••••••••"
                  type="password"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  required
                />
              </div>
            </div>

            {error && (
              <div className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-2">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-primary hover:bg-primary/90 text-background-dark font-bold text-lg py-4 rounded-full transition-all duration-300 transform active:scale-[0.98] mt-4 neon-border-glow shadow-primary/20 shadow-xl disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? '注册中...' : '创建账号'}
            </button>
          </form>
        </GlassCard>

        <div className="mt-8 text-center">
          <p className="text-white/60 text-sm">
            已有账号？
            <button onClick={onBack} className="text-primary font-bold hover:underline transition-all ml-1 underline-offset-4">
              返回登录
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};
