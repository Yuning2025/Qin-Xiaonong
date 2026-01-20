
import React, { useState } from 'react';
import { GlassCard } from '../components/GlassCard';
import { Modal } from '../components/Modal';

interface ProfileProps {
  email: string;
  onLogout: () => void;
  onBack: () => void;
  onViewHistory: () => void;
}

export const Profile: React.FC<ProfileProps> = ({ email, onLogout, onBack, onViewHistory }) => {
  const [showFeedback, setShowFeedback] = useState(false);
  const [showComingSoon, setShowComingSoon] = useState(false);
  const handleComingSoon = () => {
    setShowComingSoon(true);
  };

  return (
    <div className="flex-1 flex flex-col p-6 overflow-y-auto pb-32">
      <header className="flex items-center justify-between mb-8">
        <button onClick={onBack} className="size-10 flex items-center justify-center rounded-full bg-white/5">
          <span className="material-symbols-outlined">arrow_back</span>
        </button>
        <h2 className="font-bold tracking-widest uppercase text-white/80">个人中心</h2>
        <div className="size-10"></div>
      </header>

      <div className="flex flex-col items-center mb-8">
        <div className="size-24 rounded-full border-2 border-primary/30 p-1 mb-4">
          <div 
            className="w-full h-full rounded-full bg-cover bg-center"
            style={{ backgroundImage: 'url("https://lh3.googleusercontent.com/aida-public/AB6AXuB8L17OueujuLnL_42pvrrB7a4730Eo2DVPx7L2_XONhgOmJgQwjUYe_CDPb0-yfS1YVZ10elB4JA8wTBUU0sgSTiKRA-XQ-QqI3kpF7Enuv1HcusPli0bj5Gn4HDM1q_Iy7djvXA-Ty0Sj3RAU0DTSkVlKLyzz04JCTl7SmHDwavM9hv1qD-lGZfhuI5uIJiOgkoL5-XN8NCbErV6qpFyIXEFY6irpsn5cSLk-7XRdxK3Ecn_SFIDUXeaoWt815W87LFTd2JZ6bwE")' }}
          ></div>
        </div>
        <h3 className="text-xl font-bold">{email.split('@')[0]}</h3>
        <p className="text-white/40 text-sm">{email}</p>
      </div>

      <div className="space-y-4">
        {/* Account Settings */}
        <button 
          onClick={handleComingSoon}
          className="w-full flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/5 hover:bg-white/10 transition-colors"
        >
          <div className="flex items-center gap-3">
            <span className="material-symbols-outlined text-white/40">settings</span>
            <span className="text-sm font-medium">账户设置 (修改密码)</span>
          </div>
          <span className="material-symbols-outlined text-white/20">chevron_right</span>
        </button>

        {/* Diagnostic History -> Links to Data/History View */}
        <button 
          onClick={onViewHistory}
          className="w-full flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/5 hover:bg-white/10 transition-colors"
        >
          <div className="flex items-center gap-3">
            <span className="material-symbols-outlined text-white/40">history</span>
            <span className="text-sm font-medium">诊断历史记录 (AI 对话回顾)</span>
          </div>
          <span className="material-symbols-outlined text-white/20">chevron_right</span>
        </button>

        {/* Expert Certification */}
        <button 
          onClick={handleComingSoon}
          className="w-full flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/5 hover:bg-white/10 transition-colors"
        >
          <div className="flex items-center gap-3">
            <span className="material-symbols-outlined text-white/40">verified_user</span>
            <span className="text-sm font-medium">认证专家</span>
          </div>
          <span className="text-[10px] text-white/20 font-mono">CLOSED</span>
        </button>

        {/* Help & Feedback */}
        <button 
          onClick={() => setShowFeedback(!showFeedback)}
          className="w-full flex flex-col p-4 bg-white/5 rounded-xl border border-white/5 transition-colors"
        >
          <div className="w-full flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="material-symbols-outlined text-white/40">help</span>
              <span className="text-sm font-medium">帮助与反馈 (版本信息)</span>
            </div>
            <span className={`material-symbols-outlined text-white/20 transition-transform ${showFeedback ? 'rotate-90' : ''}`}>chevron_right</span>
          </div>
          {showFeedback && (
            <div className="mt-4 w-full p-4 bg-primary/5 rounded-lg border border-primary/10 space-y-3 text-[11px] text-white/60 animate-in fade-in">
              <p><span className="text-primary font-bold">程序开发者：</span>区数据局 曹宇宁</p>
              <p><span className="text-primary font-bold">软件著作权：</span>已获得国家知识产权局软件著作权登记</p>
              <p><span className="text-primary font-bold">联系方式：</span>办公室联系电话 7218259</p>
            </div>
          )}
        </button>

        <button 
          onClick={onLogout}
          className="w-full mt-8 py-4 rounded-xl border border-red-500/30 text-red-500 font-bold hover:bg-red-500/10 transition-all"
        >
          退出登录
        </button>
      </div>

      <Modal
        open={showComingSoon}
        onClose={() => setShowComingSoon(false)}
        title="暂未开放功能"
        subtitle="Notice"
        primaryActionLabel="我知道了"
      >
        当前功能正在开发中，敬请期待后续更新。
      </Modal>
    </div>
  );
};
