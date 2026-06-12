import { useState, useEffect, useRef } from 'react';
import GlobeCanvas from './GlobeCanvas';

type Role = 'rage' | 'user' | 'result' | 'error' | 'action' | 'sys';
interface Msg { id: number; role: Role; text: string; ts: string; }

const NAV_ITEMS = [
  { id: 'uplink', icon: 'radar', label: 'Core Uplink' },
  { id: 'apps', icon: 'apps', label: 'App Control' },
  { id: 'input', icon: 'keyboard', label: 'HID & Screen' },
  { id: 'file', icon: 'folder_open', label: 'File Matrix' },
  { id: 'system', icon: 'terminal', label: 'System CLI' },
  { id: 'comm', icon: 'travel_explore', label: 'Comms & Web' },
];

const QUICK_CHIPS = [
  { label: 'Screenshot', icon: 'screenshot' },
  { label: 'Sys Info', icon: 'memory' },
  { label: 'Clipboard', icon: 'content_paste' },
  { label: 'Google', icon: 'language' },
  { label: 'Explorer', icon: 'folder_open' },
  { label: 'Notepad', icon: 'edit_note' },
  { label: 'Volume 70%', icon: 'volume_up' },
  { label: 'Task Mgr', icon: 'monitor_heart' },
];

const PROMPT_SCENARIOS = [
  {
    prompt: "open the RAGE AI launch website",
    logs: [
      { role: 'action', text: "⚡ ACTION → open_url", delay: 800 },
      { role: 'result', text: "Chrome launched. Navigating to RAGE launch site.", delay: 1500 }
    ]
  },
  {
    prompt: "lock my pc",
    logs: [
      { role: 'action', text: "⚡ ACTION → execute_powershell", delay: 800 },
      { role: 'sys', text: "Calling Windows API: LockWorkStation...", delay: 600 },
      { role: 'result', text: "System locked successfully.", delay: 1200 }
    ]
  },
  {
    prompt: "message TONY STARK on whatsapp you gotta tough competition big bro",
    logs: [
      { role: 'sys', text: "Searching WhatsApp contact directory for 'TONY STARK'...", delay: 1000 },
      { role: 'action', text: "⚡ ACTION → send_whatsapp_message", delay: 800 },
      { role: 'result', text: "Message sent: \"you gotta tough competition big bro\"", delay: 1500 }
    ]
  }
];

const ts = () => new Date().toLocaleTimeString('en-US', { hour12: false });

export default function MockDashboard({ onComplete }: { onComplete?: () => void }) {
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [inputVal, setInputVal] = useState('');
  const [globeReady, setGlobeReady] = useState(false);
  const msgCounter = useRef(0);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const [cursorVisible, setCursorVisible] = useState(true);

  // Task A: Zoom & Cursor state hooks
  const [zoomClass, setZoomClass] = useState('zoomed-reset');
  const [cursorPos, setCursorPos] = useState({ x: 0, y: 0 });
  const [cursorTransition, setCursorTransition] = useState('none');
  const [isDrifting, setIsDrifting] = useState(true);
  const [isSpringing, setIsSpringing] = useState(false);
  const [cursorScale, setCursorScale] = useState(1);
  const [rippleActive, setRippleActive] = useState(false);

  const screenRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const sendBtnRef = useRef<HTMLButtonElement>(null);

  const addMsg = (role: Role, text: string) => {
    setMsgs(prev => [...prev, { id: ++msgCounter.current, role, text, ts: ts() }]);
  };

  const getUnscaledCoords = (el: HTMLElement) => {
    if (!screenRef.current) return { x: 0, y: 0 };
    let x = 0;
    let y = 0;
    let current: HTMLElement | null = el;
    while (current && current !== screenRef.current) {
      x += current.offsetLeft;
      y += current.offsetTop;
      current = current.offsetParent as HTMLElement | null;
    }
    return {
      x: x + el.offsetWidth / 2,
      y: y + el.offsetHeight / 2
    };
  };

  // Initialize cursor position to the center of screen on mount
  useEffect(() => {
    window.scrollTo(0, 0);
    if (screenRef.current) {
      const rect = screenRef.current.getBoundingClientRect();
      setCursorPos({ x: rect.width / 2, y: rect.height / 2 });
    }
  }, []);

  // Update cursor position if window is resized and cursor is idling
  useEffect(() => {
    const handleResize = () => {
      if (isDrifting && screenRef.current) {
        const rect = screenRef.current.getBoundingClientRect();
        setCursorPos({ x: rect.width / 2, y: rect.height / 2 });
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [isDrifting]);

  const onCompleteRef = useRef(onComplete);
  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  const hasTriggeredOverride = useRef(false);
  const handleOverride = () => {
    if (hasTriggeredOverride.current) return;
    hasTriggeredOverride.current = true;
    setCursorVisible(false);
    setZoomClass('zoomed-reset');
    if (onCompleteRef.current) {
      onCompleteRef.current();
    }
  };

  // Keyboard shortcut Ctrl+K to bypass typing simulation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        handleOverride();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Pick a random scenario on component creation
  const scenarioRef = useRef<typeof PROMPT_SCENARIOS[0] | null>(null);

  useEffect(() => {
    if (!scenarioRef.current) {
      scenarioRef.current = PROMPT_SCENARIOS[Math.floor(Math.random() * PROMPT_SCENARIOS.length)];
    }
    if (!globeReady) return;

    // Initial greeting
    addMsg('rage', 'JARVIS uplink established. Neural core synchronized. All systems operational. I have preemptively optimized your session parameters. You may proceed.');
    addMsg('sys', 'Connected to pywebview API — full execution mode active.');

    let isCancelled = false;

    const runSimulation = async () => {
      const scenario = scenarioRef.current || PROMPT_SCENARIOS[0];

      // 1. Cursor idle drift in full screen for 1.8s
      await new Promise(r => setTimeout(r, 1800));
      if (isCancelled || hasTriggeredOverride.current) return;

      // 2. Zoom to chat area (transition takes 1.2s, stay stable)
      setZoomClass('zoomed-in');
      await new Promise(r => setTimeout(r, 1500));
      if (isCancelled || hasTriggeredOverride.current) return;

      // Disable idle drift before first movement
      setIsDrifting(false);

      // A. Move cursor to Input Field (takes 0.7s)
      if (inputRef.current) {
        const coords = getUnscaledCoords(inputRef.current);
        setCursorTransition('left 0.7s cubic-bezier(0.16, 1, 0.3, 1), top 0.7s cubic-bezier(0.16, 1, 0.3, 1)');
        setCursorPos(coords);
      }

      // Wait 0.7s for cursor to arrive
      await new Promise(r => setTimeout(r, 700));
      if (isCancelled || hasTriggeredOverride.current) return;

      // Apply spring overshoot active class for 400ms
      setIsSpringing(true);
      setTimeout(() => setIsSpringing(false), 400);

      // Pause 300ms before typing
      await new Promise(r => setTimeout(r, 300));
      if (isCancelled || hasTriggeredOverride.current) return;

      // Type the prompt letter by letter
      for (let i = 0; i < scenario.prompt.length; i++) {
        setInputVal(scenario.prompt.substring(0, i + 1));
        await new Promise(r => setTimeout(r, 30 + Math.random() * 60)); // Standard typing speed
        if (isCancelled || hasTriggeredOverride.current) return;
      }

      // Pause 300ms before moving to send
      await new Promise(r => setTimeout(r, 300));
      if (isCancelled || hasTriggeredOverride.current) return;

      // B. Move cursor to SEND button (takes 0.7s - Phase 5)
      if (sendBtnRef.current) {
        const coords = getUnscaledCoords(sendBtnRef.current);
        setCursorTransition('left 0.7s cubic-bezier(0.16, 1, 0.3, 1), top 0.7s cubic-bezier(0.16, 1, 0.3, 1)');
        setCursorPos(coords);
      }

      // Wait 0.7s for cursor to arrive
      await new Promise(r => setTimeout(r, 700));
      if (isCancelled || hasTriggeredOverride.current) return;

      // Click SEND (physical press: scale to 0.85 for 80ms, ripple for 300ms)
      setCursorScale(0.85);
      setRippleActive(true);
      setTimeout(() => setCursorScale(1), 80);
      setTimeout(() => setRippleActive(false), 300);

      // Send
      setInputVal('');
      addMsg('user', scenario.prompt);

      // Pan to chat box
      setZoomClass('zoomed-chat');

      // Play out logs
      for (const log of scenario.logs) {
        await new Promise(r => setTimeout(r, log.delay));
        if (isCancelled || hasTriggeredOverride.current) return;
        addMsg(log.role as Role, log.text);
      }

      // Wait 1.0s after final log is shown before resetting
      await new Promise(r => setTimeout(r, 1000));
      if (isCancelled || hasTriggeredOverride.current) return;

      // Hide cursor and zoom out smoothly showing the whole screen
      setCursorVisible(false);
      setZoomClass('zoomed-out');

      // Wait 1.2s for zoom-out transition to complete, then call onComplete
      await new Promise(r => setTimeout(r, 1200));
      if (isCancelled || hasTriggeredOverride.current) return;
      if (onCompleteRef.current) onCompleteRef.current();
    };

    runSimulation();

    return () => { isCancelled = true; };
  }, [globeReady]);

  useEffect(() => {
    const lastMsg = msgs[msgs.length - 1];
    if (!lastMsg) return;

    if (lastMsg.role === 'user' && chatContainerRef.current) {
      // Pinned scroll: Align the user message to the top of the visible panel
      const container = chatContainerRef.current;
      const messageElements = container.querySelectorAll('.chat-msg-wrapper');
      const userMsgElement = messageElements[messageElements.length - 1] as HTMLElement;
      if (userMsgElement) {
        container.scrollTo({
          top: userMsgElement.offsetTop - 12, // offset slightly for padding
          behavior: 'auto' // instant scroll
        });
      }
    } else if (chatContainerRef.current) {
      // Smooth scroll to bottom for all other logs (greetings, actions, results, sys)
      chatContainerRef.current.scrollTo({
        top: chatContainerRef.current.scrollHeight,
        behavior: 'smooth'
      });
    }
  }, [msgs]);

  const renderMsg = (m: Msg) => {
    const baseStyle: React.CSSProperties = { fontFamily: 'JetBrains Mono', lineHeight: 1.6, wordBreak: 'break-word' };

    if (m.role === 'user') return (
      <div key={m.id} className="chat-msg-wrapper flex flex-col items-end gap-1">
        <div className="text-[9px] text-[#5f3e3e] tracking-[0.12em] uppercase">USER [GUEST_01] &middot; {m.ts}</div>
        <div style={{ ...baseStyle }} className="max-w-[85%] px-3.5 py-2.5 bg-[#00283c8c] border border-[#00dbe933] text-xs text-[#ffdad8] text-right">
          {m.text}
        </div>
      </div>
    );

    if (m.role === 'rage') return (
      <div key={m.id} className="chat-msg-wrapper flex flex-col gap-1">
        <div className="text-[9px] text-[#af8786] tracking-[0.12em] uppercase">R.A.G.E. [SYS_ADMIN] &middot; {m.ts}</div>
        <div style={{ ...baseStyle }} className="max-w-[85%] px-3.5 py-2.5 bg-[#2e1a1aA6] border border-[#5f3e3e66] text-xs text-[#ffdad8]">
          {m.text}
        </div>
      </div>
    );

    if (m.role === 'action') return (
      <div key={m.id} style={{ ...baseStyle }} className="chat-msg-wrapper px-3.5 py-1.5 bg-[#00281e66] border border-[#00ff9c40] text-[11px] text-[#19ff9d] font-bold">
        {m.text}
      </div>
    );

    if (m.role === 'result' || m.role === 'sys') return (
      <div key={m.id} style={{ ...baseStyle }} className="chat-msg-wrapper pl-3.5 border-l-2 border-[#5f3e3e] text-[11px] text-[#af8786]">
        {m.text}
      </div>
    );
  };

  return (
    <div 
      ref={screenRef}
      id="screen1"
      className={`flex h-screen w-full bg-[#0d0505] text-[#ffdad8] overflow-hidden font-mono text-sm scanline-overlay relative crt-flicker ${zoomClass}`}
    >
      {/* CRT vignette overlay */}
      <div className="crt-vignette" />

      {/* ─── LEFT SIDEBAR ─── */}
      <div className="hidden md:flex w-[240px] flex-shrink-0 bg-[#0d0505] border-r border-[#2a1616] flex-col relative z-10 r-blur-target">
        <div className="h-16 border-b border-[#2a1616] flex items-center px-5 gap-3">
          <div className="w-8 h-8 bg-[#FF003C] cyber-chamfer-sm flex items-center justify-center font-bold text-black font-display text-lg">R</div>
          <div>
            <div className="font-display font-bold text-[#FF003C] tracking-widest text-lg leading-none">RAGE</div>
            <div className="text-[8px] text-[#5f3e3e] tracking-widest mt-0.5">SYSTEM_V2.0</div>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto p-3 space-y-1">
          {NAV_ITEMS.map(item => (
            <div key={item.id} className={`nav-item ${item.id === 'uplink' ? 'active' : ''}`}>
              <span className="material-symbols-outlined text-[18px]">{item.icon}</span>
              <span className="tracking-widest uppercase">{item.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ─── MAIN CONTENT ─── */}
      <div className="flex-1 flex flex-col relative">
        {/* Top Header */}
        <div className="h-[42px] border-b border-[#2a1616] flex items-center justify-between px-4 text-[10px] bg-[#0a0404] z-10 relative">
          <div className="flex gap-4 sm:gap-6 text-[#af8786] tracking-widest items-center">
            <span className="hidden sm:flex items-center gap-1.5"><span className="material-symbols-outlined text-[14px]">memory</span> CPU: 6.6%</span>
            <span className="hidden sm:flex items-center gap-1.5"><span className="material-symbols-outlined text-[14px]">storage</span> RAM: 11.4/23.8GB</span>
            <span className="text-[#00FF9C] flex items-center gap-1.5 font-bold">
              <div className="w-1.5 h-1.5 bg-[#00FF9C] rounded-full animate-pulse shadow-[0_0_5px_#00FF9C]" />
              UPLINK_STABLE
            </span>
          </div>
          <div className="flex gap-3 sm:gap-4 items-center">
            <div className="hidden md:flex items-center gap-2 text-[#5f3e3e]">
              <span className="uppercase tracking-widest">LLM_PROVIDER:</span>
              <span className="text-[#ffdad8] border border-[#5f3e3e] px-2 py-0.5 rounded-sm bg-[#1b0909]">Auto (Fallback)</span>
            </div>
            <span className="hidden sm:inline-block material-symbols-outlined text-[16px] text-[#5f3e3e] cursor-pointer hover:text-[#ffdad8]">bar_chart</span>
            <span className="hidden sm:inline-block material-symbols-outlined text-[16px] text-[#5f3e3e] cursor-pointer hover:text-[#ffdad8]">alarm</span>
            <span className="hidden sm:inline-block material-symbols-outlined text-[16px] text-[#5f3e3e] cursor-pointer hover:text-[#ffdad8]">fact_check</span>
            <span className="material-symbols-outlined text-[16px] text-[#5f3e3e] cursor-pointer hover:text-[#ffdad8]">settings</span>
          </div>
        </div>

        {/* Workspace */}
        <div className="flex-1 flex flex-col md:flex-row overflow-hidden relative">
          
          {/* Visualizer Area */}
          <div className="h-[35vh] w-full border-b border-[#2a1616] md:h-auto md:w-auto md:flex-1 md:border-r md:border-b-0 relative flex flex-col r-blur-target">
            <div className="absolute top-4 left-4 z-20 text-[10px] text-[#ffdad8] font-bold tracking-widest flex items-center gap-2">
              ENTITY_VISUALIZATION <span className="text-[#5f3e3e] font-normal">0xRAGE_CORE</span>
            </div>
            <div className="flex-1 relative">
              <GlobeCanvas onReady={() => setGlobeReady(true)} />
            </div>
            
            {/* INITIATE_OVERRIDE button matching screenshot */}
            <div className="absolute bottom-6 left-6 z-20 flex flex-col gap-2">
              <button 
                onClick={handleOverride}
                className="bg-[#FF003C] hover:bg-[#cc0030] text-[#3a0010] font-bold tracking-widest text-[11px] px-6 py-3 border-none cursor-pointer transition-colors cyber-chamfer-sm"
              >
                INITIATE_OVERRIDE
              </button>
              <div className="text-[8px] text-[#5f3e3e] tracking-widest uppercase text-center">CTRL+K &rarr; FOCUS INPUT</div>
            </div>
          </div>

          {/* Right Panel: Comm Log & Quick Actions */}
          <div className="w-full md:w-[420px] flex-shrink-0 flex flex-col bg-[#0a0404] relative z-10 flex-1 md:flex-initial">
            <div className="h-10 border-b border-[#2a1616] flex items-center px-4 justify-between text-[10px] text-[#ffdad8] tracking-widest font-bold bg-[#150808]">
              <span className="truncate">COMMUNICATION_LOG</span>
              <div className="flex items-center gap-3">
                <button 
                  onClick={handleOverride}
                  className="md:hidden px-2 py-0.5 border border-[#FF003C] text-[#FF003C] hover:bg-[#FF003C]/10 transition-colors text-[9px] font-bold tracking-widest cursor-pointer rounded-sm"
                >
                  SKIP INTRO
                </button>
                <span className="hidden sm:flex items-center gap-1.5 text-[#5f3e3e] font-normal"><span className="material-symbols-outlined text-[14px]">lock</span> ENCRYPTED</span>
              </div>
            </div>
            
            <div ref={chatContainerRef} className="flex-1 overflow-y-auto p-4 space-y-4 r-comms">
              {msgs.map(renderMsg)}
              <div ref={chatEndRef} />
            </div>

            <div className="h-[320px] md:h-[260px] border-t border-[#2a1616] flex flex-col bg-[#0d0505] r-cmd-bar">
              <div className="px-4 py-2 border-b border-[#1b0909]">
                <div className="text-[9px] text-[#5f3e3e] tracking-widest uppercase mb-2">QUICK_ACTIONS //</div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                  {QUICK_CHIPS.map((chip, i) => (
                    <button key={i} className="flex items-center justify-center gap-1.5 border border-[#2a1616] bg-[#150808] hover:bg-[#1b0909] text-[9px] text-[#af8786] hover:text-[#ffdad8] py-1.5 rounded-sm transition-colors">
                      <span className="material-symbols-outlined text-[12px]">{chip.icon}</span>
                      <span className="truncate">{chip.label}</span>
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex-1 flex items-start p-4 relative">
                <span className="material-symbols-outlined text-[#5f3e3e] absolute left-4 top-[22px]">mic</span>
                <span className="text-[#FF003C] font-bold absolute left-10 top-[22px]">&gt;</span>
                <div
                  ref={inputRef as any}
                  className="cmd-input pl-14 pr-24 py-1.5 h-28 bg-transparent border-none outline-none resize-none overflow-hidden text-xs text-[#ffdad8] tracking-wider leading-relaxed whitespace-pre-wrap select-none"
                >
                  {inputVal ? (
                    <>
                      {inputVal}
                      <span className="inline-block w-1.5 h-3.5 bg-[#FF003C] ml-0.5 align-middle animate-caret-blink" />
                    </>
                  ) : (
                    <span className="text-[#5f3e3e]">
                      ENTER_COMMAND... (&uarr; history)
                      <span className="inline-block w-1.5 h-3.5 bg-[#5f3e3e] ml-0.5 align-middle animate-caret-blink" />
                    </span>
                  )}
                </div>
                <button 
                  ref={sendBtnRef}
                  className="absolute right-4 top-[18px] bg-transparent hover:bg-[#1b0909] border border-[#2a1616] text-[#af8786] text-[10px] font-bold tracking-widest px-4 py-1.5 transition-colors cursor-pointer rounded-sm flex items-center gap-1"
                >
                  SEND <span className="material-symbols-outlined text-[12px]">arrow_forward</span>
                </button>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* Custom Mouse Pointer */}
      <div 
        id="cursor" 
        className={`${isDrifting ? 'cursor-idle' : ''} ${isSpringing ? 'cursor-spring-active' : ''}`}
        style={{
          position: 'absolute',
          left: `${cursorPos.x}px`,
          top: `${cursorPos.y}px`,
          pointerEvents: 'none',
          zIndex: 100,
          willChange: 'left, top, transform',
          transition: cursorTransition,
          transform: `scale(${cursorScale})`,
          opacity: cursorVisible ? 1 : 0
        }}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ display: 'block' }}>
          <path d="M2 2 L22 10 L12 12 L10 22 Z" fill="#FF003C" fillOpacity="0.15" stroke="#FF003C" strokeWidth="2" strokeLinejoin="round" />
          <path d="M5 5 L17 10 L12 12 L10 17 Z" fill="#FF3366" />
        </svg>
        <div 
          id="cursor-ripple" 
          className={rippleActive ? 'active' : ''}
        />
      </div>
    </div>
  );
}
