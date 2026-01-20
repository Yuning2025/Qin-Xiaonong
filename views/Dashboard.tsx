
import React, { useState, useEffect } from 'react';

interface DashboardProps {
  userEmail: string;
  onStartDiagnosis: () => void;
  onOpenAssistant: () => void;
  onOpenData: () => void;
  onOpenProfile: () => void;
  onLogout: () => void;
}

interface WeatherData {
  temp: number;
  condition: string;
  humidity: number;
  windSpeed: number;
  locationName: string;
  loading: boolean;
}

export const Dashboard: React.FC<DashboardProps> = ({ 
  userEmail, 
  onStartDiagnosis, 
  onOpenAssistant, 
  onOpenData,
  onOpenProfile,
  onLogout 
}) => {
  const [weather, setWeather] = useState<WeatherData>({
    temp: 28,
    condition: '正在获取...',
    humidity: 0,
    windSpeed: 0,
    locationName: '定位中...',
    loading: true
  });

  useEffect(() => {
    const fetchWeather = async (lat: number, lon: number) => {
      try {
        const response = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m`);
        const data = await response.json();
        const weatherCodes: { [key: number]: string } = {
          0: '晴朗 Clear', 1: '晴间多云 Mostly Clear', 2: '多云 Partly Cloudy', 3: '阴 Overcast',
          45: '雾 Fog', 48: '雾 Fog', 51: '毛毛雨 Drizzle', 61: '小雨 Rain', 71: '小雪 Snow',
          80: '阵雨 Showers', 95: '雷阵雨 Thunderstorm'
        };
        setWeather({
          temp: Math.round(data.current.temperature_2m),
          condition: weatherCodes[data.current.weather_code] || '多云 Cloudy',
          humidity: data.current.relative_humidity_2m,
          windSpeed: data.current.wind_speed_10m,
          locationName: '当前位置',
          loading: false
        });
      } catch (err) {
        console.error("Weather fetch failed", err);
        setWeather(prev => ({ ...prev, condition: '获取失败', loading: false }));
      }
    };

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => fetchWeather(pos.coords.latitude, pos.coords.longitude),
        () => {
          fetchWeather(34.2658, 108.9541);
          setWeather(prev => ({ ...prev, locationName: '陕西 西安 (默认)' }));
        }
      );
    } else {
      fetchWeather(34.2658, 108.9541);
    }
  }, []);

  return (
    <div className="relative z-10 flex flex-col min-h-screen pb-24">
      {/* TopAppBar */}
      <header className="flex items-center p-6 justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-primary/20 p-1 rounded-full border border-primary/30">
            <div 
              className="bg-center bg-no-repeat aspect-square bg-cover rounded-full size-10" 
              style={{ backgroundImage: 'url("https://lh3.googleusercontent.com/aida-public/AB6AXuB8L17OueujuLnL_42pvrrB7a4730Eo2DVPx7L2_XONhgOmJgQwjUYe_CDPb0-yfS1YVZ10elB4JA8wTBUU0sgSTiKRA-XQ-QqI3kpF7Enuv1HcusPli0bj5Gn4HDM1q_Iy7djvXA-Ty0Sj3RAU0DTSkVlKLyzz04JCTl7SmHDwavM9hv1qD-lGZfhuI5uIJiOgkoL5-XN8NCbErV6qpFyIXEFY6irpsn5cSLk-7XRdxK3Ecn_SFIDUXeaoWt815W87LFTd2JZ6bwE")' }}
            ></div>
          </div>
          <div>
            <h2 className="text-white text-lg font-bold leading-tight tracking-tight">
              秦小农 <span className="text-primary font-light">V3</span>
            </h2>
            <p className="text-white/50 text-xs">智能农业助手</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={onLogout}
            className="flex size-11 items-center justify-center rounded-full glass-card text-white hover:bg-white/10 transition-colors"
          >
            <span className="material-symbols-outlined text-white/60">logout</span>
          </button>
        </div>
      </header>

      {/* Weather Widget Card */}
      <div className="px-6 py-2">
        <div className="glass-card rounded-xl p-5 flex items-center justify-between blue-glow border-electric-blue/20">
          <div className="flex flex-col">
            <div className="flex items-center gap-2 mb-1">
              <span className="material-symbols-outlined text-electric-blue text-sm">location_on</span>
              <p className="text-white/60 text-xs font-medium uppercase tracking-wider">{weather.locationName}</p>
            </div>
            <div className="flex items-end gap-2">
              <span className="text-4xl font-bold text-white">{weather.loading ? '--' : weather.temp}°C</span>
              <span className="text-electric-blue text-sm font-medium pb-1">{weather.condition}</span>
            </div>
            <div className="mt-3 flex gap-4">
              <div className="flex items-center gap-1">
                <span className="material-symbols-outlined text-[16px] text-white/40">water_drop</span>
                <span className="text-white/70 text-xs">{weather.humidity}% 湿度</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="material-symbols-outlined text-[16px] text-white/40">air</span>
                <span className="text-white/70 text-xs">{weather.windSpeed} km/h</span>
              </div>
            </div>
          </div>
          <div className="relative">
            <div className="absolute inset-0 bg-electric-blue/20 blur-xl rounded-full"></div>
            <span className="material-symbols-outlined text-6xl text-white relative z-10" style={{ fontVariationSettings: "'FILL' 1" }}>
              {weather.condition.includes('晴') ? 'wb_sunny' : 'cloud'}
            </span>
          </div>
        </div>
      </div>

      {/* Hero: 拍照识病 Pulse Button */}
      <div className="flex-1 flex flex-col items-center justify-center py-10">
        <div className="text-center mb-8">
          <h1 className="text-white text-3xl font-bold tracking-tight px-4">AI 实时诊断</h1>
          <p className="text-white/50 text-sm mt-2">快速扫描作物，秒级识别病虫害</p>
        </div>
        
        <div className="relative group">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 border border-primary/20 rounded-full"></div>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-52 h-52 border border-primary/40 rounded-full pulse-animation"></div>
          
          <button 
            onClick={onStartDiagnosis}
            className="relative z-10 flex flex-col items-center justify-center size-44 rounded-full bg-primary text-background-dark shadow-2xl hover:scale-105 active:scale-95 transition-transform duration-300"
          >
            <span className="material-symbols-outlined text-5xl font-light">camera</span>
            <span className="mt-2 text-lg font-bold">拍照识病</span>
          </button>
          
          <div className="absolute -top-4 -right-4 size-10 rounded-full glass-card flex items-center justify-center text-primary border-primary/30">
            <span className="material-symbols-outlined text-sm">psychology</span>
          </div>
          <div className="absolute -bottom-2 -left-4 size-12 rounded-full glass-card flex items-center justify-center text-electric-blue border-electric-blue/30">
            <span className="material-symbols-outlined text-sm">filter_center_focus</span>
          </div>
        </div>

        <div className="mt-12">
          <button 
            onClick={onStartDiagnosis}
            className="glass-card px-6 py-2.5 rounded-full flex items-center gap-2 border-white/5 text-white/80 text-sm font-medium hover:bg-white/5"
          >
            <span className="material-symbols-outlined text-lg">image</span>
            从相册选择识别
          </button>
        </div>
      </div>

      {/* Floating Bottom Nav Bar */}
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 w-[90%] max-w-md h-16 glass-card rounded-full border-white/10 flex items-center justify-around px-4 z-50 neon-glow">
        <button className="flex flex-col items-center justify-center text-primary">
          <span className="material-symbols-outlined text-[28px]" style={{ fontVariationSettings: "'FILL' 1" }}>home</span>
          <span className="text-[10px] font-bold mt-0.5">首页</span>
        </button>
        <button onClick={onOpenData} className="flex flex-col items-center justify-center text-white/40 hover:text-white transition-colors">
          <span className="material-symbols-outlined text-[28px]">bar_chart</span>
          <span className="text-[10px] mt-0.5">数据</span>
        </button>
        <div className="w-2 h-2"></div>
        <button 
          onClick={onOpenAssistant}
          className="flex flex-col items-center justify-center text-white/40 hover:text-white transition-colors"
        >
          <span className="material-symbols-outlined text-[28px]">forum</span>
          <span className="text-[10px] mt-0.5">AI 问答</span>
        </button>
        <button onClick={onOpenProfile} className="flex flex-col items-center justify-center text-white/40 hover:text-white transition-colors">
          <span className="material-symbols-outlined text-[28px]">person</span>
          <span className="text-[10px] mt-0.5">我的</span>
        </button>
      </div>
    </div>
  );
};
