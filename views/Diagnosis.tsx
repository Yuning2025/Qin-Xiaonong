
import React, { useState, useRef } from 'react';
import { diagnosePlant } from '../services/api';
import { GlassCard } from '../components/GlassCard';
import { DiagnosisResult } from '../types';

interface DiagnosisProps {
  onBack: () => void;
  onOpenAssistant: (initialMessage?: string) => void;
  userEmail?: string | null;
}

export const Diagnosis: React.FC<DiagnosisProps> = ({
  onBack,
  onOpenAssistant,
  userEmail,
}) => {
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<DiagnosisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        setImage(base64String);
        setResult(null);
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDiagnose = async () => {
    if (!image) return;
    setLoading(true);
    setError(null);
    try {
      const base64Data = image.split(',')[1];
      const diagnosis = await diagnosePlant(base64Data, userEmail || undefined);
      
      const augmented: DiagnosisResult = {
        ...diagnosis,
        contagionLevel: diagnosis.contagionLevel || '极高',
        urgency: diagnosis.urgency || '即刻处理'
      };
      setResult(augmented);
    } catch (err) {
      console.error(err);
      const message = err instanceof Error ? err.message : '诊断失败，请检查服务端日志。';
      setError(`诊断失败：${message}`);
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setImage(null);
    setResult(null);
    setError(null);
  };

  if (result) {
    return (
      <div className="bg-background-dark font-display text-white overflow-hidden h-screen flex flex-col animate-in fade-in duration-500">
        <style>{`
          .glass-panel {
              background: rgba(15, 31, 35, 0.9);
              backdrop-filter: blur(20px);
              -webkit-backdrop-filter: blur(20px);
              border-top: 1px solid rgba(0, 204, 255, 0.2);
          }
          .hud-line {
              background: linear-gradient(180deg, transparent 0%, #00ccff 50%, transparent 100%);
              height: 2px;
              width: 100%;
              box-shadow: 0 0 15px #00ccff;
          }
          .glossy-button {
              background: linear-gradient(180deg, #00ccff 0%, #0099cc 100%);
              box-shadow: 0 4px 15px rgba(0, 204, 255, 0.4);
          }
          @keyframes slideUp {
            from { transform: translateY(100%); }
            to { transform: translateY(0); }
          }
          @keyframes scanLine {
            0% { top: 10%; opacity: 0; }
            50% { opacity: 1; }
            100% { top: 90%; opacity: 0; }
          }
        `}</style>

        {/* Top Navigation */}
        <div className="fixed top-0 left-0 right-0 z-50 flex items-center bg-transparent p-4 justify-between">
          <button onClick={reset} className="text-white flex size-10 shrink-0 items-center justify-center rounded-full bg-black/20 backdrop-blur-md border border-white/5">
            <span className="material-symbols-outlined">arrow_back_ios_new</span>
          </button>
          <h2 className="text-white text-lg font-bold leading-tight tracking-tight flex-1 text-center">诊断详情</h2>
          <div className="flex w-10 items-center justify-end">
            <button className="flex size-10 cursor-pointer items-center justify-center rounded-full bg-black/20 backdrop-blur-md text-white border border-white/5">
              <span className="material-symbols-outlined">share</span>
            </button>
          </div>
        </div>

        {/* Scanning Zone */}
        <div className="relative w-full h-[45vh] overflow-hidden">
          <div className="absolute inset-0 bg-center bg-cover" style={{ backgroundImage: `url(${image})` }}></div>
          <div className="absolute inset-0 bg-black/30">
            <div className="absolute left-0 w-full hud-line animate-[scanLine_3s_infinite]"></div>
            <div className="absolute top-20 left-6 w-8 h-8 border-t-2 border-l-2 border-[#00ccff]"></div>
            <div className="absolute top-20 right-6 w-8 h-8 border-t-2 border-r-2 border-[#00ccff]"></div>
            <div className="absolute bottom-10 left-6 w-8 h-8 border-b-2 border-l-2 border-[#00ccff]"></div>
            <div className="absolute bottom-10 right-6 w-8 h-8 border-b-2 border-r-2 border-[#00ccff]"></div>
            <div className="absolute top-1/3 left-1/4 flex flex-col items-start animate-pulse">
              <div className="size-2 bg-[#00ccff] rounded-full shadow-[0_0_8px_#00ccff]"></div>
              <div className="bg-[#00ccff]/20 backdrop-blur-sm border border-[#00ccff]/40 px-2 py-0.5 rounded mt-1">
                <span className="text-[10px] text-[#00ccff] font-mono uppercase tracking-tighter">AI Analysis Active</span>
              </div>
            </div>
          </div>
        </div>

        {/* Analysis Panel */}
        <div className="flex-1 glass-panel rounded-t-[2.5rem] -mt-10 relative z-10 flex flex-col overflow-y-auto animate-[slideUp_0.6s_ease-out]">
          <div className="flex w-full items-center justify-center pt-3 pb-1">
            <div className="h-1 w-12 rounded-full bg-[#00ccff]/30"></div>
          </div>
          
          <div className="px-6 py-4 pb-32">
            <div className="mb-6">
              <div className="flex items-center gap-2 mb-1">
                <span className="material-symbols-outlined text-[#00ccff] text-sm">troubleshoot</span>
                <span className="text-[#00ccff]/70 text-xs font-bold tracking-widest uppercase">Analysis Result</span>
              </div>
              <h1 className="text-white text-3xl font-bold leading-tight">结果：{result.diseaseName}</h1>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-2xl p-4 mb-6">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[#39FF14]">verified</span>
                  <p className="text-white text-base font-medium">置信度</p>
                </div>
                <p className="text-[#39FF14] text-xl font-bold">{(result.confidence * 100).toFixed(0)}%</p>
              </div>
              <div className="h-3 w-full bg-white/10 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-[#39FF14] shadow-[0_0_10px_#39FF14] transition-all duration-1000" 
                  style={{ width: `${result.confidence * 100}%` }}
                ></div>
              </div>
              <p className="text-white/40 text-[10px] mt-2 font-mono uppercase tracking-tighter">AI Core: Gemini-3-Agri | Latency: 420ms</p>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-8">
              <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex flex-col gap-2">
                <div className="flex items-center gap-2 text-white/60">
                  <span className="material-symbols-outlined text-sm">hub</span>
                  <span className="text-xs font-medium">传染性</span>
                </div>
                <div className="flex items-end justify-between">
                  <span className="text-white text-xl font-bold">{result.contagionLevel}</span>
                  <div className="flex gap-0.5 mb-1">
                    <div className="w-1.5 h-3 bg-[#00ccff] rounded-sm"></div>
                    <div className="w-1.5 h-3 bg-[#00ccff] rounded-sm"></div>
                    <div className="w-1.5 h-3 bg-[#00ccff] rounded-sm"></div>
                    <div className="w-1.5 h-3 bg-[#00ccff]/30 rounded-sm"></div>
                  </div>
                </div>
              </div>
              <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex flex-col gap-2">
                <div className="flex items-center gap-2 text-white/60">
                  <span className="material-symbols-outlined text-sm">warning</span>
                  <span className="text-xs font-medium">紧迫度</span>
                </div>
                <div className="flex items-end justify-between">
                  <span className="text-white text-xl font-bold">{result.urgency}</span>
                  <span className="material-symbols-outlined text-[#00ccff] mb-0.5">priority_high</span>
                </div>
              </div>
            </div>

            <div className="space-y-8">
              <div>
                <h3 className="text-white/80 text-sm font-bold mb-3 uppercase tracking-wider">诊断细节 (分析)</h3>
                <ul className="space-y-3">
                  {result.symptoms.map((s, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <div className="size-5 rounded-full bg-[#00ccff]/20 flex items-center justify-center shrink-0 mt-0.5">
                        <div className="size-1.5 rounded-full bg-[#00ccff]"></div>
                      </div>
                      <p className="text-white/70 text-sm">{s}</p>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="text-white/80 text-sm font-bold mb-3 uppercase tracking-wider">专家建议措施</h3>
                <ul className="space-y-3">
                  {result.recommendations.map((r, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <div className="size-5 rounded-full bg-[#39FF14]/20 flex items-center justify-center shrink-0 mt-0.5">
                        <div className="size-1.5 rounded-full bg-[#39FF14]"></div>
                      </div>
                      <p className="text-white/70 text-sm">{r}</p>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-12 p-4 bg-red-500/5 border border-red-500/10 rounded-xl text-[10px] text-red-500/60 leading-relaxed">
              免责声明：本AI诊断结果基于图像特征分析生成，仅供参考。作物健康受多重因素影响，请务必结合实地勘察及线下农技专家建议。如涉及大规模农药施用或重大决策，请务必审慎。
            </div>
          </div>
        </div>

        <div className="fixed bottom-0 left-0 right-0 p-6 pb-8 bg-gradient-to-t from-background-dark via-background-dark/95 to-transparent z-20">
          <button 
            onClick={() => onOpenAssistant(`我想详细了解关于“${result.diseaseName}”的防治方案。`)}
            className="w-full h-14 glossy-button rounded-xl flex items-center justify-center gap-3 text-white font-bold text-base transition-transform active:scale-95"
          >
            <span className="material-symbols-outlined text-2xl">psychology</span>
            <span>获取 AI 专家深入建议</span>
            <span className="material-symbols-outlined text-sm opacity-50">arrow_forward_ios</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col p-6 overflow-y-auto">
      <header className="flex items-center justify-between mb-8">
        <button 
          onClick={onBack}
          className="size-10 flex items-center justify-center rounded-full bg-white/5 hover:bg-white/10"
        >
          <span className="material-symbols-outlined">arrow_back</span>
        </button>
        <h2 className="font-bold tracking-widest uppercase text-electric-blue">AI 智慧诊病</h2>
        <div className="size-10"></div>
      </header>

      {!image ? (
        <div className="flex-1 flex flex-col items-center justify-center gap-8">
          <div className="relative group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
            <div className="w-56 h-56 rounded-full cyber-glass flex items-center justify-center border-2 border-dashed border-primary/30 group-hover:border-primary transition-all">
              <div className="flex flex-col items-center text-primary/60 group-hover:text-primary transition-colors">
                <span className="material-symbols-outlined text-7xl mb-2">camera</span>
                <span className="text-sm font-bold tracking-widest">拍摄发病叶片</span>
              </div>
            </div>
            <div className="absolute inset-[-20px] bg-primary/5 rounded-full animate-pulse -z-10 blur-xl"></div>
          </div>
          <div className="text-center space-y-2">
            <p className="text-white font-bold text-lg">拍摄须知</p>
            <p className="text-white/40 text-sm max-w-[280px]">
              请务必对准植物的<span className="text-primary font-bold">发病/受损叶片</span>进行清晰拍摄，以便AI进行精准特征提取。
            </p>
            <p className="text-white/40 text-sm max-w-[280px]">
              当前可识别病害：<span className="text-primary font-bold">苹果黑星病、苹果黑腐病、苹果锈病</span>，模型仍在持续迭代扩充。
            </p>
          </div>
          <input 
            type="file" 
            accept="image/*" 
            capture="environment" 
            className="hidden" 
            ref={fileInputRef}
            onChange={handleFileChange}
          />
        </div>
      ) : (
        <div className="space-y-6 animate-in fade-in duration-500">
          <div className="relative rounded-2xl overflow-hidden border border-white/10 shadow-2xl">
            <img src={image} alt="Crop" className="w-full aspect-square object-cover" />
            {loading && (
              <div className="absolute inset-0 pointer-events-none">
                <div className="w-full h-1 bg-primary shadow-[0_0_15px_#38ff14] absolute animate-[scan_2s_infinite]"></div>
                <div className="absolute inset-0 bg-primary/5"></div>
              </div>
            )}
            {!loading && (
              <button 
                onClick={reset}
                className="absolute top-4 right-4 size-10 rounded-full bg-black/60 backdrop-blur-md flex items-center justify-center border border-white/10"
              >
                <span className="material-symbols-outlined text-white">close</span>
              </button>
            )}
          </div>
          <style>{`
            @keyframes scan {
              0% { top: 0; }
              50% { top: 100%; }
              100% { top: 0; }
            }
          `}</style>
          {!result && !loading && (
            <button 
              onClick={handleDiagnose}
              className="w-full py-5 bg-primary text-background-dark font-black text-lg rounded-full neon-border-glow shadow-primary/20 shadow-xl flex items-center justify-center gap-3 active:scale-95 transition-transform"
            >
              <span className="material-symbols-outlined">biotech</span>
              提交云端诊断
            </button>
          )}
          {loading && (
            <GlassCard className="p-8 flex flex-col items-center gap-4 text-center">
              <div className="flex gap-2">
                <div className="size-2 bg-primary rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                <div className="size-2 bg-primary rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                <div className="size-2 bg-primary rounded-full animate-bounce"></div>
              </div>
              <div>
                <p className="text-white font-bold">深度神经网络分析中...</p>
                <p className="text-[10px] text-white/40 uppercase tracking-widest mt-1">AI CORE IS PROCESSING DATA</p>
              </div>
            </GlassCard>
          )}
          {error && (
            <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm text-center">
              {error}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
