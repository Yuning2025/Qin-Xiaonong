
import React, { useState, useEffect, useMemo } from 'react';
import { GlassCard } from '../components/GlassCard';
import { CropType, ChatSession } from '../types';

interface DataProps {
  selectedCrop: CropType | null;
  onSelectCrop: (crop: CropType) => void;
  chatSessions: ChatSession[];
  onBack: () => void;
  onGoToHistory: () => void;
  onSelectSession: (session: ChatSession) => void;
}

// Conventional growth data: Total days and stages
const cropGrowthDefinitions: Record<string, { totalDays: number, stages: { name: string, startDay: number, healthValue: number }[] }> = {
  '苹果': {
    totalDays: 180,
    stages: [
      { name: '萌芽期', startDay: 0, healthValue: 20 },
      { name: '开花期', startDay: 30, healthValue: 45 },
      { name: '果实膨大', startDay: 60, healthValue: 70 },
      { name: '快速生长', startDay: 100, healthValue: 95 },
      { name: '着色期', startDay: 140, healthValue: 100 },
      { name: '成熟期', startDay: 165, healthValue: 85 },
      { name: '采收后', startDay: 180, healthValue: 60 }
    ]
  },
  '番茄': {
    totalDays: 100,
    stages: [
      { name: '苗期', startDay: 0, healthValue: 15 },
      { name: '花蕾期', startDay: 20, healthValue: 40 },
      { name: '开花坐果', startDay: 35, healthValue: 75 },
      { name: '果实膨大', startDay: 55, healthValue: 100 },
      { name: '成熟期', startDay: 85, healthValue: 90 },
      { name: '采收盛期', startDay: 100, healthValue: 70 }
    ]
  },
  '玉米': {
    totalDays: 120,
    stages: [
      { name: '出苗期', startDay: 0, healthValue: 10 },
      { name: '拔节期', startDay: 25, healthValue: 45 },
      { name: '抽雄期', startDay: 50, healthValue: 80 },
      { name: '吐丝期', startDay: 65, healthValue: 100 },
      { name: '灌浆期', startDay: 85, healthValue: 90 },
      { name: '完熟期', startDay: 110, healthValue: 60 }
    ]
  },
  '小麦': {
    totalDays: 240,
    stages: [
      { name: '出苗', startDay: 0, healthValue: 10 },
      { name: '分蘖', startDay: 30, healthValue: 30 },
      { name: '拔节', startDay: 150, healthValue: 60 },
      { name: '孕穗', startDay: 180, healthValue: 85 },
      { name: '抽穗', startDay: 200, healthValue: 100 },
      { name: '成熟', startDay: 230, healthValue: 80 }
    ]
  }
};

export const Data: React.FC<DataProps> = ({ 
  selectedCrop, 
  onSelectCrop, 
  chatSessions,
  onBack,
  onGoToHistory,
  onSelectSession
}) => {
  const [plantingDate, setPlantingDate] = useState<string>('');
  const [weather, setWeather] = useState({ temp: 24, humidity: 60, loading: true });

  useEffect(() => {
    const savedDate = localStorage.getItem(`planting_date_${selectedCrop}`);
    if (savedDate) setPlantingDate(savedDate);
    
    const fetchWeather = async () => {
      try {
        if (navigator.geolocation) {
          navigator.geolocation.getCurrentPosition(async (pos) => {
            const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${pos.coords.latitude}&longitude=${pos.coords.longitude}&current=temperature_2m,relative_humidity_2m`);
            const data = await res.json();
            setWeather({
              temp: Math.round(data.current.temperature_2m),
              humidity: data.current.relative_humidity_2m,
              loading: false
            });
          }, () => setWeather(prev => ({ ...prev, loading: false })));
        }
      } catch (err) {
        setWeather(prev => ({ ...prev, loading: false }));
      }
    };
    fetchWeather();
  }, [selectedCrop]);

  const handleDateChange = (date: string) => {
    setPlantingDate(date);
    if (selectedCrop) {
      localStorage.setItem(`planting_date_${selectedCrop}`, date);
    }
  };

  const calculatedStats = useMemo(() => {
    if (!selectedCrop || !plantingDate) return null;
    
    const start = new Date(plantingDate);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    const def = cropGrowthDefinitions[selectedCrop];
    if (!def) return null;

    // Find current stage
    let currentStageIndex = 0;
    for (let i = def.stages.length - 1; i >= 0; i--) {
      if (diffDays >= def.stages[i].startDay) {
        currentStageIndex = i;
        break;
      }
    }

    const harvestDate = new Date(start);
    harvestDate.setDate(harvestDate.getDate() + def.totalDays);

    return {
      daysElapsed: diffDays,
      currentStage: def.stages[currentStageIndex].name,
      currentStageIndex,
      estimatedHarvest: harvestDate.toLocaleDateString(),
      stages: def.stages,
      totalDuration: def.totalDays
    };
  }, [selectedCrop, plantingDate]);

  if (!selectedCrop) {
    return (
      <div className="flex-1 flex flex-col p-6 animate-in fade-in duration-500">
        <header className="mb-8">
          <button onClick={onBack} className="size-10 flex items-center justify-center rounded-full bg-white/5 mb-4">
            <span className="material-symbols-outlined">arrow_back</span>
          </button>
          <h2 className="text-2xl font-bold text-white">配置种植作物</h2>
          <p className="text-white/40 text-sm">选择您当前主要种植的作物类型进行数据监测</p>
        </header>
        
        <div className="grid grid-cols-2 gap-4">
          {(['苹果', '番茄', '玉米', '小麦'] as CropType[]).map((crop) => (
            <button
              key={crop}
              onClick={() => onSelectCrop(crop)}
              className="glass-card p-6 flex flex-col items-center gap-3 active:scale-95 transition-all hover:border-primary/50"
            >
              <div className="size-16 rounded-full bg-primary/10 flex items-center justify-center">
                <span className="material-symbols-outlined text-4xl text-primary">
                  {crop === '苹果' ? 'eco' : crop === '番茄' ? 'nutrition' : 'agriculture'}
                </span>
              </div>
              <span className="font-bold text-lg text-white">{crop}</span>
            </button>
          ))}
          
          <div className="glass-card p-6 flex flex-col items-center gap-3 opacity-40 cursor-not-allowed grayscale border-dashed bg-white/5">
            <div className="size-16 rounded-full bg-white/5 flex items-center justify-center">
              <span className="material-symbols-outlined text-4xl text-white/40">add_circle</span>
            </div>
            <span className="font-bold text-lg text-white/40">待新增</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col p-6 overflow-y-auto pb-32">
      <header className="flex items-center justify-between mb-8">
        <button onClick={onBack} className="size-10 flex items-center justify-center rounded-full bg-white/5">
          <span className="material-symbols-outlined">arrow_back</span>
        </button>
        <div className="flex flex-col items-center">
          <h2 className="font-bold tracking-widest uppercase text-electric-blue text-[10px]">数据中心</h2>
          <span className="text-white font-bold text-lg">{selectedCrop} 生命周期推算</span>
        </div>
        <button onClick={() => onSelectCrop(null as any)} className="text-[10px] text-white/30 uppercase border border-white/10 px-2 py-1 rounded">更换作物</button>
      </header>

      <div className="space-y-6">
        {/* Date Input Card */}
        <GlassCard className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <span className="material-symbols-outlined text-primary">calendar_month</span>
            <div className="flex-1">
              <p className="text-[10px] text-white/40 uppercase tracking-widest font-bold">种植起始日期</p>
              <input 
                type="date" 
                value={plantingDate}
                onChange={(e) => handleDateChange(e.target.value)}
                className="w-full bg-transparent text-white font-bold text-lg border-none focus:ring-0 p-0"
              />
            </div>
          </div>
          {!plantingDate && (
            <div className="p-3 bg-primary/5 border border-primary/20 rounded-lg text-[10px] text-primary/80 animate-pulse">
              请设置种植开始日期以开启生长周期推算
            </div>
          )}
        </GlassCard>

        {plantingDate && calculatedStats && (
          <>
            <GlassCard className="p-6">
              <div className="flex justify-between items-center mb-6">
                <div className="flex flex-col">
                  <h3 className="text-white font-bold">推算生长曲线</h3>
                  <p className="text-[10px] text-white/40 uppercase tracking-widest">Inferred Growth Cycle</p>
                </div>
                <div className="px-3 py-1 bg-primary/10 rounded-full border border-primary/20 flex items-center gap-2">
                  <span className="size-1.5 bg-primary rounded-full animate-pulse"></span>
                  <span className="text-[10px] text-primary font-bold">当前：{calculatedStats.currentStage}</span>
                </div>
              </div>
              
              <div className="h-44 relative flex items-end justify-between px-2 pt-4">
                <div className="absolute inset-0 flex flex-col justify-between opacity-5 pointer-events-none pb-8 pt-4">
                  {[1, 2, 3].map(i => <div key={i} className="w-full h-px bg-white"></div>)}
                </div>

                {calculatedStats.stages.map((stage, i) => (
                  <div key={i} className="flex-1 flex flex-col items-center group h-full justify-end">
                    <div 
                      className="w-full mx-1 rounded-t-sm transition-all duration-700"
                      style={{ 
                        height: `${stage.healthValue}%`, 
                        backgroundColor: i === calculatedStats.currentStageIndex ? '#38ff14' : 'rgba(255,255,255,0.08)',
                        boxShadow: i === calculatedStats.currentStageIndex ? '0 0 15px rgba(56, 255, 20, 0.4)' : 'none'
                      }}
                    ></div>
                    <div className="h-10 flex items-center justify-center">
                      <span className={`text-[7px] text-center w-full transform -rotate-45 mt-2 origin-center whitespace-nowrap ${i === calculatedStats.currentStageIndex ? 'text-primary font-bold' : 'text-white/20'}`}>
                        {stage.name}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="mt-8 grid grid-cols-2 gap-4 p-4 bg-white/5 rounded-2xl border border-white/5">
                <div className="flex flex-col">
                  <span className="text-[8px] text-white/30 uppercase tracking-widest">已种植时长</span>
                  <span className="text-lg font-bold text-white">{calculatedStats.daysElapsed} 天</span>
                </div>
                <div className="flex flex-col text-right">
                  <span className="text-[8px] text-white/30 uppercase tracking-widest">预计成熟日期</span>
                  <span className="text-lg font-bold text-primary">{calculatedStats.estimatedHarvest}</span>
                </div>
              </div>
            </GlassCard>
            
            <div className="grid grid-cols-2 gap-4">
              <GlassCard className="p-4 border-l-4 border-l-orange-400">
                <div className="flex items-center gap-2 mb-2">
                  <span className="material-symbols-outlined text-orange-400 text-lg">thermostat</span>
                  <span className="text-[10px] text-white/40 uppercase font-bold tracking-widest">气象预测</span>
                </div>
                <div className="text-2xl font-bold text-white">{weather.loading ? '--' : weather.temp}°C</div>
                <div className="text-[8px] text-white/30 mt-1 uppercase">常规适温区间 (15-32°C)</div>
              </GlassCard>
              <GlassCard className="p-4 border-l-4 border-l-blue-400">
                <div className="flex items-center gap-2 mb-2">
                  <span className="material-symbols-outlined text-blue-400 text-lg">humidity_low</span>
                  <span className="text-[10px] text-white/40 uppercase font-bold tracking-widest">环境湿度</span>
                </div>
                <div className="text-2xl font-bold text-white">{weather.loading ? '--' : weather.humidity}%</div>
                <div className="text-[8px] text-white/30 mt-1 uppercase">建议保持 (55%-75%)</div>
              </GlassCard>
            </div>
          </>
        )}

        <div className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-white/40 text-[10px] font-bold uppercase tracking-[0.2em]">智能建议与问答</h3>
            <button onClick={onGoToHistory} className="text-[10px] text-primary font-bold uppercase hover:underline">对话档案</button>
          </div>
          
          <div className="space-y-2">
            {chatSessions.length === 0 ? (
              <GlassCard className="p-8 text-center border-dashed border-white/5">
                <p className="text-white/20 text-xs italic">暂无历史问答记录</p>
              </GlassCard>
            ) : (
              chatSessions.slice(0, 2).map((session) => (
                <button 
                  key={session.id}
                  onClick={() => onSelectSession(session)}
                  className="w-full text-left p-4 glass-card flex items-center gap-4 hover:border-primary/30 transition-all"
                >
                  <div className="size-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary border border-primary/20">
                    <span className="material-symbols-outlined text-xl">forum</span>
                  </div>
                  <div className="flex-1 overflow-hidden">
                    <p className="text-sm font-bold text-white/90 truncate">{session.title}</p>
                    <p className="text-[9px] text-white/30 font-mono">{new Date(session.timestamp).toLocaleString()}</p>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
