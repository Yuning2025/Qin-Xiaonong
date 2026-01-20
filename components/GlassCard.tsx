
import React from 'react';

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
}

export const GlassCard: React.FC<GlassCardProps> = ({ children, className = "" }) => {
  return (
    <div className={`relative overflow-hidden cyber-glass rounded-xl shadow-2xl ${className}`}>
      {/* Inner Glow Effect */}
      <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-electric-blue/50 to-transparent"></div>
      {children}
    </div>
  );
};
