
import React, { useState } from 'react';

interface WelcomeProps {
  onStart: () => void;
}

export const Welcome: React.FC<WelcomeProps> = ({ onStart }) => {
  const [showLetter, setShowLetter] = useState(true);

  const letterBody = [
    '我是曹宇宁，这款“智能农作物病虫害识别与防治系统”的项目负责人，也是咱们宝鸡市凤翔区数据局数字经济发展服务中心的一名普通干部。',
    '提笔写这封信时，窗外是家乡熟悉的景色，我的心情却久久不能平静。既有项目终于落地的如释重负，更有一种漂泊游子终归故里的踏实与感动。',
    '以前，我总觉得技术的世界在远方。我曾背起行囊远赴海外求学，在异国他乡的实验室里，我见识过前沿的计算机技术；我也曾站在各类科技竞赛的领奖台上，接过那一座座代表着荣誉的奖杯。那时，我以为成功的定义，就是留在灯红酒绿的大城市，用代码编织繁华。',
    '2024年之前，我在深圳市一家国企研究院工作，拿着月入两万的优厚薪资，过着许多人眼中的“体面生活”。但每当夜深人静，我不止一次地问自己：“学这一身本事，难道仅仅是为了在大城市的写字楼里通过各种参数？那些拿过奖的技术，离老百姓的生活到底有多远？”',
    '“技能报国”，这四个字不仅仅是书本上的口号，更是我内心深处最躁动的渴望。',
    '于是，2024年，我做出了一个让身边很多人不解的决定：放弃深圳的高薪工作，响应“凤翔区百人计划”的号召，作为高层次引进人才，回到宝鸡凤翔——这片生我养我的黄土地。',
    '因为我终于明白：技术再高深，如果不落在地上，不服务于家乡父老的急难愁盼，那就永远只是冰冷空洞的代码。',
    '这个项目的缘起，源于一封群众投递到区长信箱的留言。那短短几行字里，写的是咱们农户面对病虫害时的无助，是对“科技下乡”最朴素的期盼。那一刻，我深知，这就是我回来的意义。区委组织部“揭榜挂帅”的号令一响，我没有丝毫犹豫，第一时间报了名。',
    '但我深知，光有我一个人的代码是不够的。',
    '幸运的是，在这条“科技助农”的路上，我不是独行者。这个项目的成功研发，离不开他们几位的帮助：区农业推广服务中心的张哲源同志，他不辞辛劳走遍田间地头，为系统提供了最宝贵的病虫害样本和专业防治方案，为我构筑“农学大脑”提供了许多的农业知识；区委办公室的寇梦蕾和区数据局的刘新元同志，针对农业知识库文档整理与统筹协调，确保了项目的落地实现。',
    '我尝试着把最先进的“图数据库”与“大模型微调技术”引入到咱们的田间地头。这不是为了炫耀技术，而是为了让您只需掏出手机拍张照，几秒钟内就能知道庄稼得了什么病，该用什么药——不仅要治得好，还要用药少、更绿色。',
    '这款APP，是我作为引进的高层次人才交出的一份答卷，也是我作为一名回乡事业工作人员的“投名状”。它不仅仅是一行行代码的堆砌，更是我们对这片土地深沉的爱。我们希望用数字技术，为咱们凤翔的特色农业装上“智慧大脑”，让咱们手中的“老把式”也能连上“新科技”。',
    '目前系统刚刚起步，肯定还有不完善的地方。恳请您多提宝贵意见，就像当初那封投入区长信箱的信一样，您的每一个建议，都是我们继续前行的动力。',
    '未来，我们将继续努力，让技术的光，照亮乡村振兴的每一寸土地。',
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
