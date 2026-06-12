import { useState, useEffect } from 'react';
import MockDashboard from './components/MockDashboard';
import LaunchSite from './components/LaunchSite';

type AppStage = 'teaser' | 'glitch' | 'reveal';

function App() {
  const [stage, setStage] = useState<AppStage>('teaser');
  const [glitchPhase, setGlitchPhase] = useState<'shake' | 'crt'>('shake');

  // Custom cursor states
  const [mousePos, setMousePos] = useState({ x: -100, y: -100 });
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePos({ x: e.clientX, y: e.clientY });
    };
    
    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      
      const isInteractive = 
        target.tagName === 'BUTTON' || 
        target.tagName === 'A' || 
        target.tagName === 'INPUT' || 
        target.closest('button') || 
        target.closest('a') ||
        window.getComputedStyle(target).cursor === 'pointer' ||
        target.classList.contains('cursor-pointer') ||
        target.classList.contains('cursor-crosshair') ||
        target.classList.contains('cursor-help');
      
      setIsHovered(!!isInteractive);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseover', handleMouseOver);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseover', handleMouseOver);
    };
  }, []);

  useEffect(() => {
    if (stage === 'glitch') {
      // 0ms - 400ms: visual glitch shaking and blinks
      const crtTimer = setTimeout(() => {
        setGlitchPhase('crt');
      }, 400);

      // 400ms - 800ms: CRT collapse power-down effect, then fade in the main site
      const revealTimer = setTimeout(() => {
        setStage('reveal');
      }, 800);

      return () => {
        clearTimeout(crtTimer);
        clearTimeout(revealTimer);
      };
    }
  }, [stage]);

  return (
    <div className="relative w-screen h-screen bg-[#08090b] overflow-hidden custom-cursor-active">
      
      {/* Custom Cursor Element */}
      <div 
        className="hidden md:block pointer-events-none fixed z-[9999]"
        style={{
          left: mousePos.x,
          top: mousePos.y,
          transform: 'translate(-50%, -50%)',
        }}
      >
        {/* Cursor Center Dot */}
        <div 
          className={`rounded-full transition-all duration-150 ${
            stage === 'reveal'
              ? (isHovered ? 'w-2.5 h-2.5 bg-lp-accent' : 'w-1.5 h-1.5 bg-lp-ink')
              : (isHovered ? 'w-2.5 h-2.5 bg-[#FF003C]' : 'w-1.5 h-1.5 bg-[#00FF9C]')
          }`}
        />
        
        {/* Cursor Outer Ring */}
        <div 
          className={`absolute rounded-full border transition-all duration-[300ms] cubic-bezier(0.16, 1, 0.3, 1) ${
            stage === 'reveal'
              ? (isHovered ? 'w-8 h-8 border-dashed border-lp-accent scale-110' : 'w-5 h-5 border-solid border-lp-ink/25')
              : (isHovered ? 'w-8 h-8 border-dashed border-[#00F0FF] scale-125' : 'w-6 h-6 border-solid border-[#FF003C]/35')
          }`}
          style={{
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
          }}
        />
      </div>

      {/* Screen 1 / 2 (Teaser Dashboard and Glitch Overlay) */}
      <div 
        className={`w-full h-full bg-[#0d0505] overflow-hidden transition-opacity duration-300 ${
          stage === 'reveal' ? 'opacity-0 pointer-events-none' : 'opacity-100'
        } ${
          stage === 'glitch' 
            ? (glitchPhase === 'shake' ? 'glitch-active' : 'crt-shutdown') 
            : ''
        }`}
      >
        <MockDashboard onComplete={() => setStage('glitch')} />
      </div>

      {/* Screen 3 (Launch Website) */}
      <div 
        className={`absolute inset-0 ${
          stage === 'reveal' 
            ? 'reveal-active pointer-events-auto overflow-y-auto bg-[#F5F2EE]' 
            : 'opacity-0 pointer-events-none'
        }`}
      >
        <LaunchSite />
      </div>
    </div>
  );
}

export default App;
