
import React from 'react';

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  return (
    <div className="relative flex min-h-screen w-full flex-col overflow-hidden bg-background-dark">
      {/* Ambient Background Glows */}
      <div className="fixed inset-0 cyber-grid pointer-events-none opacity-20"></div>
      <div className="fixed top-[-10%] left-[-10%] w-[60%] h-[60%] bg-primary/10 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="fixed bottom-[-10%] right-[-10%] w-[60%] h-[60%] bg-electric-blue/10 rounded-full blur-[120px] pointer-events-none"></div>
      
      <main className="relative z-10 flex flex-col min-h-screen">
        {children}
      </main>
    </div>
  );
};
