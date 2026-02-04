
import React, { useState } from 'react';

interface WelcomeProps {
  onStart: () => void;
}

export const Welcome: React.FC<WelcomeProps> = ({ onStart }) => {
  const [showLetter, setShowLetter] = useState(true);

  const letterBody = [
    '我是曹宇宁，“智能农作物病虫害识别与防治系统”的项目负责人，也是宝鸡市凤翔区数据局数字经济发展服务中心的一名普通干部。',
    '提笔写这封信时，窗外是熟悉的麦田与乡道，心中涌动的不是豪言壮语，而是一份沉甸甸的责任——让技术真正走进田间地头，为乡亲们解决实实在在的难题。',
    '这个项目的起点，源于一封群众写给区长信箱的留言。内容很短，却字字恳切：面对突如其来的病虫害，农户们常常束手无策，既怕误判，又怕乱用药。那一刻我意识到，再先进的算法，如果不能帮农民少走一步弯路、少打一次冤枉药，就只是实验室里的摆设。',
    '在区委组织部“揭榜挂帅”机制的支持下，我成功揭榜立项。更幸运的是，这条“科技助农”之路，我并非独行。这个项目的成功研发，离不开他们几位的帮助：区农业推广服务中心的张哲源同志，他不辞辛劳走遍田间地头，为系统提供了最宝贵的病虫害样本和专业防治方案，为我构筑“农学大脑”提供了扎实的农业知识；区委办公室的寇梦蕾同志和区数据局的刘新元同志，在农业知识库整理与跨部门协调中倾力支持，确保了项目顺利落地。',
    '我把图数据库和大模型微调技术带到了凤翔的田野上。我们希望，未来农户只需掏出手机拍一张照片，就能在几秒内准确识别病害、获得科学、绿色、低成本的用药建议。目标很简单：治得准、用药少、成本低、更环保。',
    '这款APP，是我们用代码写给家乡的一封回信。它不华丽，但实用；不喧嚣，但真诚。我们希望，从此以后，老把式也能用上新工具，种地不再靠“猜”，丰收更有“数”。',
    '系统刚刚上线，难免有不足之处。恳请各位乡亲、专家多提宝贵意见——您的每一次反馈，都是我们优化升级的方向；您的一句“好用”，就是对我们最大的肯定。',
    '未来，我们将继续打磨技术、贴近需求，让数字之光照进乡村振兴的每一寸土地。',
    '愿风调雨顺，五谷丰登。',
  ];

  return (
    <div className="relative z-10 flex flex-col items-center justify-between min-h-screen px-6 py-16">
      {showLetter && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="relative w-[92%] max-w-3xl max-h-[80vh] overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#0d1a16] via-[#0b1412] to-[#111a18] shadow-[0_25px_80px_rgba(0,0,0,0.65)]">
            <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_20%_20%,rgba(56,255,20,0.12),transparent_45%)]"></div>
            <div className="absolute -top-16 -right-16 size-48 rounded-full bg-primary/10 blur-3xl"></div>
            <div className="relative p-6 md:p-8">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="text-[10px] uppercase tracking-[0.35em] text-primary/70">致每一位耕耘在田野的朋友的信</div>
                  <h2 className="mt-3 text-2xl md:text-3xl font-black text-white leading-tight">致每一位耕耘在田野的朋友</h2>
                </div>
                <button
                  onClick={() => setShowLetter(false)}
                  className="size-10 rounded-full border border-white/10 bg-white/5 hover:bg-white/10 text-white/80 flex items-center justify-center transition-colors"
                  aria-label="关闭"
                >
                  <span className="material-symbols-outlined text-lg">close</span>
                </button>
              </div>
              <div className="mt-5 space-y-4 text-white/70 text-sm leading-relaxed max-h-[44vh] overflow-y-auto pr-2">
                {letterBody.map((para) => (
                  <p key={para}>{para}</p>
                ))}
              </div>
              <div className="mt-6 text-white/60 text-sm">
                <div>曹宇宁</div>
                <div>宝鸡市凤翔区数据局干部 / 项目负责人</div>
              </div>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  onClick={() => setShowLetter(false)}
                  className="px-5 py-2 rounded-full bg-primary text-background-dark font-bold tracking-widest"
                >
                  开始使用
                </button>
                <button
                  onClick={() => setShowLetter(false)}
                  className="px-5 py-2 rounded-full border border-white/20 text-white/70 hover:text-white hover:border-white/40 transition-colors"
                >
                  稍后阅读
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      <div className="h-8"></div>
      
      <div className="flex flex-col items-center justify-center flex-1 w-full">
        <div className="relative group">
          <div className="relative w-64 h-64 flex items-center justify-center rounded-full cyber-glass leaf-gradient">
            <div className="absolute inset-0 bg-gradient-to-tr from-primary/20 to-electric-blue/20 rounded-full animate-pulse"></div>
            <span className="material-symbols-outlined text-[120px] text-white/90 drop-shadow-2xl" style={{ fontVariationSettings: "'FILL' 1, 'wght' 200" }}>
              eco
            </span>
            <div className="absolute w-32 h-32 border border-primary/30 rounded-full blur-xl"></div>
            <div className="absolute w-40 h-40 border border-electric-blue/20 rounded-full blur-2xl"></div>
          </div>
          <div className="absolute -top-4 -right-4 w-4 h-4 bg-primary rounded-full blur-sm opacity-60"></div>
          <div className="absolute bottom-10 -left-6 w-3 h-3 bg-electric-blue rounded-full blur-sm opacity-50"></div>
        </div>

        <div className="mt-12 text-center">
          <h1 className="text-white tracking-widest text-5xl font-bold leading-tight neon-glow-text mb-2">
            秦小农
          </h1>
          <p className="text-white/70 text-lg font-light tracking-[0.2em] uppercase pt-2">
            智慧诊病 <span className="text-primary/60 px-1">·</span> 科技兴农
          </p>
        </div>
      </div>

      <div className="w-full max-w-md space-y-8">
        <div className="flex flex-col items-center gap-6">
          <button 
            onClick={onStart}
            className="group relative flex w-full cursor-pointer items-center justify-center overflow-hidden rounded-full h-16 px-8 bg-transparent border-2 border-primary/50 hover:border-primary transition-all duration-300 neon-border-glow cyber-glass"
          >
            <div className="absolute inset-0 bg-primary/10 group-hover:bg-primary/20 transition-colors"></div>
            <span className="relative truncate text-white text-xl font-bold tracking-widest flex items-center gap-3 uppercase">
              开启智慧农业
              <span className="material-symbols-outlined text-primary group-hover:translate-x-1 transition-transform">
                arrow_forward_ios
              </span>
            </span>
          </button>

          {!showLetter && (
            <button
              onClick={() => setShowLetter(true)}
              className="text-[11px] uppercase tracking-[0.3em] text-primary/70 hover:text-primary transition-colors"
            >
              阅读来信
            </button>
          )}

          <div className="flex items-center gap-8 opacity-40">
            <div className="flex flex-col items-center">
              <span className="material-symbols-outlined text-white text-xl mb-1">precision_manufacturing</span>
              <span className="text-[10px] text-white font-medium uppercase tracking-tighter">AI Core</span>
            </div>
            <div className="h-8 w-[1px] bg-white/20"></div>
            <div className="flex flex-col items-center">
              <span className="material-symbols-outlined text-white text-xl mb-1">query_stats</span>
              <span className="text-[10px] text-white font-medium uppercase tracking-tighter">Big Data</span>
            </div>
            <div className="h-8 w-[1px] bg-white/20"></div>
            <div className="flex flex-col items-center">
              <span className="material-symbols-outlined text-white text-xl mb-1">cloud_done</span>
              <span className="text-[10px] text-white font-medium uppercase tracking-tighter">Real-time</span>
            </div>
          </div>
        </div>
        <div className="h-4"></div>
      </div>
    </div>
  );
};
