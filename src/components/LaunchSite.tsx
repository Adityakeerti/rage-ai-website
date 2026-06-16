import React, { useState, useEffect, useRef } from 'react';
import GlobeCanvas from './GlobeCanvas';

const LOG_MESSAGES = [
  'AGENT_CORE  COMPILING',
  'SAFETY_LAYER  ARMED',
  'WAITLIST  +1 JOINED',
  'AGENT_DISPATCHER  ROUTE_LOCAL',
  'INTENT_PARSER  RESOLVED',
  'APP_LAUNCH  CHROME',
  'WAITLIST  +1 JOINED',
  'MEMORY_DB  INDEXED',
  'WIN32_API  SYS_CALL_SUCCESS',
  'WAITLIST  +1 JOINED',
  'AGENT_CORE  IDLE',
  'VOICE_INPUT  PARSING',
  'SECURITY_MONITOR  SECURE',
  'WAITLIST  +1 JOINED',
];

export default function LaunchSite() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [waitlistCount, setWaitlistCount] = useState(7);
  const [isLoading, setIsLoading] = useState(false);
  const [submitError, setSubmitError] = useState('');

  // Target countdown date: 30 days from page load
  const targetDateRef = useRef<Date | null>(null);
  const [timeLeft, setTimeLeft] = useState({ days: 30, hours: 0, minutes: 0, seconds: 0 });
  const [liveLogs, setLiveLogs] = useState<{ id: number; time: string; text: string }[]>([]);

  // HUD text states for interactive 3D Globe
  const [hudStatus, setHudStatus] = useState('NEURAL_CORE: ACTIVE');
  const [hudMsg1, setHudMsg1] = useState('STABILITY: 99.8% (OPTIMIZED)');
  const [hudMsg2, setHudMsg2] = useState('SYNC_FREQ: 120.4 THz (STABLE)');

  const triggerHud = (statusText: string, msg1: string, msg2: string) => {
    setHudStatus(statusText);
    setHudMsg1(msg1);
    setHudMsg2(msg2);
  };

  const resetHud = () => {
    setHudStatus('NEURAL_CORE: ACTIVE');
    setHudMsg1('STABILITY: 99.8% (OPTIMIZED)');
    setHudMsg2('SYNC_FREQ: 120.4 THz (STABLE)');
  };

  useEffect(() => {
    const pad = (n: number) => n.toString().padStart(2, '0');
    const formatTime = (d: Date) => `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
    
    const initialMsgs = [
      'SAFETY_LAYER  ARMED',
      'AGENT_CORE  COMPILING',
      'WAITLIST  +1 JOINED',
    ];
    
    const now = new Date();
    const items = initialMsgs.map((text, i) => ({
      id: i,
      time: formatTime(new Date(now.getTime() - (2 - i) * 6000)),
      text
    }));
    
    setLiveLogs(items);
    
    let counter = 3;
    const interval = setInterval(() => {
      const nextMsg = LOG_MESSAGES[Math.floor(Math.random() * LOG_MESSAGES.length)];
      const timeStr = formatTime(new Date());
      setLiveLogs(prev => {
        const next = [...prev, { id: counter++, time: timeStr, text: nextMsg }];
        if (next.length > 3) {
          return next.slice(next.length - 3);
        }
        return next;
      });
    }, 3000);
    
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!targetDateRef.current) {
      targetDateRef.current = new Date('2026-08-03T00:00:00');
    }
    const updateTimer = () => {
      if (!targetDateRef.current) return;
      const diff = targetDateRef.current.getTime() - Date.now();
      if (diff <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
        return;
      }
      const days = Math.floor(diff / (24 * 60 * 60 * 1000));
      const hours = Math.floor((diff % (24 * 60 * 60 * 1000)) / (60 * 60 * 1000));
      const minutes = Math.floor((diff % (60 * 60 * 1000)) / (60 * 1000));
      const seconds = Math.floor((diff % (60 * 1000)) / 1000);
      setTimeLeft({ days, hours, minutes, seconds });
    };

    const interval = setInterval(updateTimer, 1000);
    // Initial run to prevent display delays
    updateTimer();
    return () => clearInterval(interval);
  }, []);

  // Fetch real count if backend/API is configured
  useEffect(() => {
    const fetchCount = async () => {
      const apiEndpoint = import.meta.env.VITE_WAITLIST_API_URL;
      const provider = import.meta.env.VITE_WAITLIST_PROVIDER; // 'api' or 'supabase'
      
      if (!apiEndpoint) return;

      try {
        if (provider === 'supabase') {
          const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
          if (!anonKey) return;
          const res = await fetch(`${apiEndpoint}/rest/v1/rpc/get_waitlist_count`, {
            method: 'POST',
            headers: {
              'apikey': anonKey,
              'Authorization': `Bearer ${anonKey}`,
              'Content-Type': 'application/json'
            }
          });
          if (res.ok) {
            const countVal = await res.json();
            if (typeof countVal === 'number') {
              setWaitlistCount(7 + countVal); // base 7 + real entries
            }
          }
        } else {
          // Standard custom API endpoint e.g., GET /api/waitlist/count
          const res = await fetch(`${apiEndpoint}/count`);
          if (res.ok) {
            const data = await res.json();
            const countVal = typeof data === 'number' ? data : data.count;
            if (typeof countVal === 'number') {
              setWaitlistCount(countVal);
            }
          }
        }
      } catch (err) {
        console.error('Error fetching waitlist count:', err);
      }
    };
    fetchCount();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes('@')) return;

    setIsLoading(true);
    setSubmitError('');
    const apiEndpoint = import.meta.env.VITE_WAITLIST_API_URL;
    const provider = import.meta.env.VITE_WAITLIST_PROVIDER;

    try {
      if (apiEndpoint) {
        if (provider === 'supabase') {
          const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
          if (!anonKey) {
            throw new Error('Supabase anon key is missing');
          }
          const res = await fetch(`${apiEndpoint}/rest/v1/waitlist`, {
            method: 'POST',
            headers: {
              'apikey': anonKey,
              'Authorization': `Bearer ${anonKey}`,
              'Content-Type': 'application/json',
              'Prefer': 'return=minimal'
            },
            body: JSON.stringify({ email, created_at: new Date().toISOString() })
          });
          // 409 = duplicate email (already on list) — treat as success
          if (!res.ok && res.status !== 409) {
            const errBody = await res.text().catch(() => '');
            throw new Error(`Submission failed (${res.status})${errBody ? ': ' + errBody : ''}`);
          }
        } else {
          // Custom API post
          const res = await fetch(apiEndpoint, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email }),
          });
          if (!res.ok) throw new Error(`Submission failed (${res.status})`);
        }
      }

      setSubmitted(true);
      setWaitlistCount(prev => prev + 1);
    } catch (err) {
      console.error('Waitlist submission error:', err);
      setSubmitError('Connection issue — please try again in a moment.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full min-h-screen bg-lp-bg text-lp-ink font-sans select-text flex flex-col items-start justify-start antialiased">
      {/* Nav Bar */}
      <header className="h-[60px] w-full border-b border-lp-ink-rule px-6 sm:px-10 flex items-center justify-between shrink-0 bg-lp-bg">
        <div className="font-mono text-[13px] font-bold tracking-[3px] text-lp-ink select-none">
          R.A.G.E.
        </div>
        <div className="font-mono text-[10px] tracking-[3px] text-lp-ink-ghost select-none">
          WINDOWS AUTOMATION AGENT // V2.0
        </div>
      </header>

      {/* Main Split Layout Container */}
      <div className="w-full flex-1 flex flex-col lg:flex-row items-stretch justify-start relative">
        
        {/* Left Column: Content */}
        <div className="w-full lg:w-[58%] flex flex-col items-start justify-start pb-12">
          
          {/* Main Content Area (Left-Anchored Column) */}
          <main className="w-full max-w-[760px] px-6 sm:px-10 pt-10 sm:pt-[60px] flex flex-col items-start justify-start shrink-0">
            
            {/* Pre-label (Rule 1 of Accent) */}
            <div className="font-mono text-[11px] tracking-[3px] text-lp-accent uppercase font-bold mb-5 select-none">
              EARLY ACCESS OPEN
            </div>

            {/* Headline */}
            <h1 className="font-bebas text-[42px] sm:text-[60px] md:text-[72px] lg:text-[80px] leading-[0.95] tracking-[1px] text-lp-ink uppercase text-left select-none">
              COMMAND EVERYTHING.
              <br />
              IT DOESN'T ASK TWICE.
            </h1>

            {/* RAGE Acronym Expansion */}
            <div className="flex flex-wrap gap-x-4 gap-y-2 mt-6 mb-1 select-none" aria-label="Rarely Appreciated Genius Entity">
              {[
                { letter: 'R', word: 'ARELY' },
                { letter: 'A', word: 'PPRECIATED' },
                { letter: 'G', word: 'ENIUS' },
                { letter: 'E', word: 'NTITY' },
              ].map(({ letter, word }, i) => (
                <span key={i} className="font-mono text-[11px] tracking-[1px]">
                  <span className="text-lp-accent font-bold">{letter}</span>
                  <span className="text-lp-ink-ghost font-normal">{word}</span>
                </span>
              ))}
            </div>

            {/* Horizontal Rule (Rule 2 of Accent) */}
            <div className="w-12 h-[2px] bg-lp-accent mt-7 mb-6"></div>

            {/* Description */}
            <p className="text-[15px] leading-[1.7] text-lp-ink-muted font-normal mb-5 text-left">
              A local, LLM-powered Windows automation agent. Type or speak any command — R.A.G.E. executes it directly on your PC. No clicking. No scripting. No asking permission.
            </p>

            {/* Learn More Button */}
            <div className="mb-10 select-none">
              <a 
                href="#how-it-works" 
                className="inline-flex items-center gap-2 px-4 py-2 border border-lp-ink-rule bg-lp-bg hover:bg-lp-surface text-lp-ink font-mono text-[11px] font-bold tracking-[1.5px] uppercase transition-colors duration-150 cursor-pointer"
                onMouseEnter={() => triggerHud('NAVIGATION: SCROLL_TARGET', 'ANCHOR: #how-it-works', 'ACTION: SCROLL_TO_OVERVIEW')}
                onMouseLeave={resetHud}
              >
                <span>Learn More</span>
                <span className="material-symbols-outlined text-[12px] animate-bounce">arrow_downward</span>
              </a>
            </div>

            {/* Countdown Timer */}
            <div className="flex items-center gap-3 sm:gap-4 mb-6 sm:mb-8 font-bebas select-none">
              <div className="flex flex-col items-center">
                <span className="text-[28px] sm:text-[36px] text-lp-ink leading-none">{timeLeft.days.toString().padStart(2, '0')}</span>
                <span className="font-mono text-[9px] text-lp-ink-ghost tracking-[2px] mt-1">DAYS</span>
              </div>
              
              {/* Separator exception of Accent */}
              <span className="text-[28px] sm:text-[36px] text-lp-accent leading-none select-none">:</span>
              
              <div className="flex flex-col items-center">
                <span className="text-[28px] sm:text-[36px] text-lp-ink leading-none">{timeLeft.hours.toString().padStart(2, '0')}</span>
                <span className="font-mono text-[9px] text-lp-ink-ghost tracking-[2px] mt-1">HRS</span>
              </div>
              
              <span className="text-[28px] sm:text-[36px] text-lp-accent leading-none select-none">:</span>
              
              <div className="flex flex-col items-center">
                <span className="text-[28px] sm:text-[36px] text-lp-ink leading-none">{timeLeft.minutes.toString().padStart(2, '0')}</span>
                <span className="font-mono text-[9px] text-lp-ink-ghost tracking-[2px] mt-1">MIN</span>
              </div>
              
              <span className="text-[28px] sm:text-[36px] text-lp-accent leading-none select-none">:</span>
              
              <div className="flex flex-col items-center">
                <span className="text-[28px] sm:text-[36px] text-lp-ink leading-none">{timeLeft.seconds.toString().padStart(2, '0')}</span>
                <span className="font-mono text-[9px] text-lp-ink-ghost tracking-[2px] mt-1">SEC</span>
              </div>
            </div>

            {/* Email Form */}
            <div 
              id="waitlist" 
              className="w-full max-w-[500px]"
              onMouseEnter={() => triggerHud('WAITLIST: ACCESS_PENDING', 'SSL_AUTHENTICATION: ENCRYPTED', 'QUEUE_STATUS: WAITING_UPLINK')}
              onMouseLeave={resetHud}
            >
              {!submitted ? (
                <>
                  <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row w-full select-none gap-3 sm:gap-0">
                    <input 
                      type="email" 
                      required
                      disabled={isLoading}
                      value={email}
                      onChange={(e) => { setEmail(e.target.value); if (submitError) setSubmitError(''); }}
                      placeholder="Enter your email address..." 
                      className={`flex-1 h-16 px-6 bg-lp-surface border-[1.5px] text-[15px] text-lp-ink placeholder-lp-ink-ghost focus:border-lp-accent outline-none font-sans disabled:opacity-50 ${
                        submitError ? 'border-[#E8002D]' : 'border-lp-ink-rule'
                      } border-b-[1.5px] sm:border-b-[1.5px] sm:border-r-0`}
                    />
                    {/* Submit Button (Rule 3 of Accent) */}
                    <button 
                      type="submit"
                      disabled={isLoading}
                      className={`h-16 px-6 bg-lp-accent border-[1.5px] border-lp-accent hover:bg-[#C0001F] hover:border-[#C0001F] text-white font-mono text-[12px] font-bold tracking-[2px] transition-all cursor-pointer select-none rounded-none w-full sm:w-auto ${isLoading ? 'opacity-50 cursor-wait' : ''}`}
                    >
                      {isLoading ? 'SUBMITTING...' : 'GET EARLY ACCESS'}
                    </button>
                  </form>
                  {submitError && (
                    <div className="mt-2 font-mono text-[10px] text-[#E8002D] tracking-[0.5px] flex items-center gap-1.5">
                      <span className="font-bold">⚠</span> {submitError}
                    </div>
                  )}
                </>
              ) : (
                <div className="w-full py-2 border-b border-lp-ink text-left">
                  <span className="font-mono text-[11px] text-lp-ink">
                    <span className="text-lp-accent font-bold">✓ </span>You're on the list. We'll reach out before anyone else.
                  </span>
                </div>
              )}
              <div className="mt-3 text-[11px] text-lp-ink-ghost text-left font-sans">
                No spam. Launch notification + early access invite. That's it.
              </div>
              <div className="mt-4 flex items-center gap-2 font-mono text-[11px] font-bold text-lp-ink tracking-[1.5px] uppercase select-none">
                <span className="w-2 h-2 rounded-full bg-lp-accent animate-pulse shadow-[0_0_8px_#E8002D]" />
                <span className="text-lp-accent">{waitlistCount.toLocaleString()}</span> ALREADY WAITING
              </div>
            </div>

            {/* Live terminal log strip */}
            <div className="mt-8 min-h-[54px] w-full max-w-[500px] select-none">
              <div className="font-mono text-[11px] text-lp-ink-muted/80 leading-[1.6] h-[54px] overflow-hidden flex flex-col justify-end">
                {liveLogs.map((log) => (
                  <div key={log.id} className="animate-fade-in-up whitespace-pre">
                    <span className="text-lp-ink-ghost">[{log.time}]</span>{' '}
                    <span className={log.text.includes('+1 JOINED') ? 'text-lp-accent font-bold' : ''}>
                      {log.text}
                    </span>
                  </div>
                ))}
              </div>
            </div>

          </main>

          {/* Divider */}
          <div className="w-[calc(100%-3rem)] sm:w-[calc(100%-5rem)] max-w-[680px] mx-6 sm:mx-10 my-6 sm:my-10 border-t border-lp-ink-rule shrink-0"></div>

          {/* How It Works */}
          <section id="how-it-works" className="w-full max-w-[760px] px-6 sm:px-10 pb-2 shrink-0 scroll-mt-20">
            <h2 className="font-mono text-[11px] tracking-[3px] text-lp-ink-ghost uppercase font-bold mb-4 select-none">
              HOW IT WORKS //
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-[1px] bg-lp-ink-rule border border-lp-ink-rule max-w-[680px]">
              {/* Step 01 */}
              <div 
                className="bg-[#F5F2EE] border-t-[2.5px] border-t-transparent p-[13.5px_18px_16px_18px] flex flex-col justify-start select-none"
                onMouseEnter={() => triggerHud('INTENT_INPUT: STAGE_01', 'SOURCE: NATURAL_SPEECH_OR_TXT', 'INTENT_BUFFER: SYNCED')}
                onMouseLeave={resetHud}
              >
                <span className="font-mono text-[10px] text-lp-accent tracking-[1px] mb-1.5 font-bold">01</span>
                <h3 className="font-sans text-[13px] font-semibold text-lp-ink tracking-[-0.2px] mb-1">SPEAK OR TYPE</h3>
                <p className="font-sans text-[11px] text-lp-ink-ghost leading-[1.5]">Give instructions in natural language — no syntax or coding required.</p>
              </div>
              {/* Step 02 */}
              <div 
                className="bg-[#F5F2EE] border-t-[2.5px] border-t-transparent p-[13.5px_18px_16px_18px] flex flex-col justify-start select-none"
                onMouseEnter={() => triggerHud('COMPILER: STAGE_02', 'LLM_ENGINE: OPTIMIZED_LLAMA_3_8B', 'CONFIDENCE_FREQ: 98.6%')}
                onMouseLeave={resetHud}
              >
                <span className="font-mono text-[10px] text-lp-accent tracking-[1px] mb-1.5 font-bold">02</span>
                <h3 className="font-sans text-[13px] font-semibold text-lp-ink tracking-[-0.2px] mb-1">RAGE PARSES INTENT</h3>
                <p className="font-sans text-[11px] text-lp-ink-ghost leading-[1.5]">The local engine compiles your request into precise system actions.</p>
              </div>
              {/* Step 03 */}
              <div 
                className="bg-[#F5F2EE] border-t-[2.5px] border-t-transparent p-[13.5px_18px_16px_18px] flex flex-col justify-start select-none"
                onMouseEnter={() => triggerHud('OS_DISPATCHER: STAGE_03', 'WIN32_API: INJECT_SYS_CALL', 'STATUS: COMMAND_SUCCESS')}
                onMouseLeave={resetHud}
              >
                <span className="font-mono text-[10px] text-lp-accent tracking-[1px] mb-1.5 font-bold">03</span>
                <h3 className="font-sans text-[13px] font-semibold text-lp-ink tracking-[-0.2px] mb-1">EXECUTES ON YOUR PC</h3>
                <p className="font-sans text-[11px] text-lp-ink-ghost leading-[1.5]">Actions run immediately via OS-level APIs, keyboard, and mouse.</p>
              </div>
            </div>
          </section>

          {/* Divider */}
          <div className="w-[calc(100%-3rem)] sm:w-[calc(100%-5rem)] max-w-[680px] mx-6 sm:mx-10 my-6 sm:my-10 border-t border-lp-ink-rule shrink-0"></div>

          {/* Example Commands */}
          <section id="example-commands" className="w-full max-w-[760px] px-6 sm:px-10 pb-2 shrink-0 scroll-mt-20">
            <h2 className="font-mono text-[11px] tracking-[3px] text-lp-ink-ghost uppercase font-bold mb-4 select-none">
              EXAMPLE_COMMANDS //
            </h2>
            <div className="font-mono text-[12px] text-lp-ink-muted leading-[2] pl-3 border-l-[2px] border-lp-accent/40 max-w-[680px] flex flex-col select-text">
              <div 
                className="hover:text-lp-accent transition-colors duration-150 cursor-pointer py-0.5"
                onMouseEnter={() => triggerHud('SHELL_LAUNCH: ACTIVE', 'TARGET: Chrome Browser', 'ARGS: url="youtube.com"')}
                onMouseLeave={resetHud}
              >
                <span className="text-lp-accent mr-2 font-bold">&gt;</span>open chrome at youtube.com
              </div>
              <div 
                className="hover:text-lp-accent transition-colors duration-150 cursor-pointer py-0.5"
                onMouseEnter={() => triggerHud('VOLUME_CONTROL: ACTIVE', 'SYS_AUDIO: MasterOutDevice', 'VALUE: setVolume(70%)')}
                onMouseLeave={resetHud}
              >
                <span className="text-lp-accent mr-2 font-bold">&gt;</span>set volume to 70
              </div>
              <div 
                className="hover:text-lp-accent transition-colors duration-150 cursor-pointer py-0.5"
                onMouseEnter={() => triggerHud('POWERSHELL_SHELL: ACTIVE', 'EXEC_POLICY: BYPASS', 'CMD: Get-Process | Sort...')}
                onMouseLeave={resetHud}
              >
                <span className="text-lp-accent mr-2 font-bold">&gt;</span>run powershell Get-Process | Sort CPU -Desc
              </div>
              <div 
                className="hover:text-lp-accent transition-colors duration-150 cursor-pointer py-0.5"
                onMouseEnter={() => triggerHud('WHATSAPP_INTEGRATION: ACTIVE', 'TARGET: Phone Contact API', 'ACTION: sendMessage("hello")')}
                onMouseLeave={resetHud}
              >
                <span className="text-lp-accent mr-2 font-bold">&gt;</span>send WhatsApp to +91... with hello
              </div>
            </div>
          </section>

          {/* Divider */}
          <div className="w-[calc(100%-3rem)] sm:w-[calc(100%-5rem)] max-w-[680px] mx-6 sm:mx-10 my-6 sm:my-10 border-t border-lp-ink-rule shrink-0"></div>

          {/* Features Grid */}
          <section id="key-features" className="w-full max-w-[760px] px-6 sm:px-10 pb-12 shrink-0 scroll-mt-20">
            <h2 className="font-mono text-[11px] tracking-[3px] text-lp-ink-ghost uppercase font-bold mb-4 select-none">
              KEY FEATURES //
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-[1px] bg-lp-ink-rule border border-lp-ink-rule max-w-[680px]">
              {/* Cell 01 */}
              <div 
                className="bg-[#F5F2EE] border-t-[2.5px] border-t-transparent p-[13.5px_18px_16px_18px] flex flex-col justify-start select-none"
                onMouseEnter={() => triggerHud('FEATURE: NL_UNDERSTANDING', 'ENGINE: NEURAL_PARSER_V2', 'KEYBOARD_VOICE: PARSING_ACTIVE')}
                onMouseLeave={resetHud}
              >
                <span className="font-mono text-[10px] text-lp-accent tracking-[1px] mb-1.5 font-bold">01</span>
                <h3 className="font-sans text-[13px] font-semibold text-lp-ink tracking-[-0.2px] mb-1">Natural Language</h3>
                <p className="font-sans text-[11px] text-lp-ink-ghost leading-[1.5]">Type or speak. R.A.G.E. understands intent, not syntax.</p>
              </div>
              {/* Cell 02 */}
              <div 
                className="bg-[#F5F2EE] border-t-[2.5px] border-t-transparent p-[13.5px_18px_16px_18px] flex flex-col justify-start select-none"
                onMouseEnter={() => triggerHud('FEATURE: MULTI_LLM_CORE', 'ENGINE: HYBRID_LLM_DISPATCHER', 'FALLBACK: CLOUD_SECURE_API')}
                onMouseLeave={resetHud}
              >
                <span className="font-mono text-[10px] text-lp-accent tracking-[1px] mb-1.5 font-bold">02</span>
                <h3 className="font-sans text-[13px] font-semibold text-lp-ink tracking-[-0.2px] mb-1">Multi-LLM Engine</h3>
                <p className="font-sans text-[11px] text-lp-ink-ghost leading-[1.5]">Local-first with cloud fallback. Always on, always fast.</p>
              </div>
              {/* Cell 03 */}
              <div 
                className="bg-[#F5F2EE] border-t-[2.5px] border-t-transparent p-[13.5px_18px_16px_18px] flex flex-col justify-start select-none"
                onMouseEnter={() => triggerHud('FEATURE: SYSTEM_HOOKS', 'WIN32_KERNEL: SYNCED', 'ACCESS_LEVEL: FULL_USER')}
                onMouseLeave={resetHud}
              >
                <span className="font-mono text-[10px] text-lp-accent tracking-[1px] mb-1.5 font-bold">03</span>
                <h3 className="font-sans text-[13px] font-semibold text-lp-ink tracking-[-0.2px] mb-1">Full OS Control</h3>
                <p className="font-sans text-[11px] text-lp-ink-ghost leading-[1.5]">Apps, files, system, browser, clipboard — everything.</p>
              </div>
              {/* Cell 04 */}
              <div 
                className="bg-[#F5F2EE] border-t-[2.5px] border-t-transparent p-[13.5px_18px_16px_18px] flex flex-col justify-start select-none"
                onMouseEnter={() => triggerHud('FEATURE: MACRO_REGISTRY', 'DATABASE: SQLITE_LOCAL_CACHE', 'SAVE_KEYS: ONE_WORD_REPLAY')}
                onMouseLeave={resetHud}
              >
                <span className="font-mono text-[10px] text-lp-accent tracking-[1px] mb-1.5 font-bold">04</span>
                <h3 className="font-sans text-[13px] font-semibold text-lp-ink tracking-[-0.2px] mb-1">Macro Memory</h3>
                <p className="font-sans text-[11px] text-lp-ink-ghost leading-[1.5]">Save command chains. Replay with one word.</p>
              </div>
              {/* Cell 05 */}
              <div 
                className="bg-[#F5F2EE] border-t-[2.5px] border-t-transparent p-[13.5px_18px_16px_18px] flex flex-col justify-start select-none"
                onMouseEnter={() => triggerHud('FEATURE: SECURITY_SHIELD', 'MODE: SANDBOX_BLOCKLIST', 'ABORT_STATE: ARMED')}
                onMouseLeave={resetHud}
              >
                <span className="font-mono text-[10px] text-lp-accent tracking-[1px] mb-1.5 font-bold">05</span>
                <h3 className="font-sans text-[13px] font-semibold text-lp-ink tracking-[-0.2px] mb-1">Safety Layer</h3>
                <p className="font-sans text-[11px] text-lp-ink-ghost leading-[1.5]">Sandbox mode, blocklist, emergency stop. You stay in control.</p>
              </div>
              {/* Cell 06 */}
              <div 
                className="bg-[#F5F2EE] border-t-[2.5px] border-t-transparent p-[13.5px_18px_16px_18px] flex flex-col justify-start select-none"
                onMouseEnter={() => triggerHud('FEATURE: ZERO_TRUST_ENV', 'NETWORK: LOCALHOST_ONLY', 'PRIVACY: ENCRYPTED_STORAGE')}
                onMouseLeave={resetHud}
              >
                <span className="font-mono text-[10px] text-lp-accent tracking-[1px] mb-1.5 font-bold">06</span>
                <h3 className="font-sans text-[13px] font-semibold text-lp-ink tracking-[-0.2px] mb-1">Runs Locally</h3>
                <p className="font-sans text-[11px] text-lp-ink-ghost leading-[1.5]">Your data never leaves your machine. Privacy by default.</p>
              </div>
            </div>
          </section>

        </div>

        {/* Right Column: Dynamic floating 3D Globe Visualizer */}
        <div className="hidden lg:block lg:w-[42%] sticky top-[60px] h-[calc(100vh-60px)] border-l border-lp-ink-rule overflow-hidden bg-[#F0ECE6]/30 select-none">
          <GlobeCanvas
            onReady={() => {}}
            theme="light"
            statusText={hudStatus}
            subText1={hudMsg1}
            subText2={hudMsg2}
          />
        </div>

      </div>

      {/* Footer */}
      <footer className="w-full border-t border-lp-ink-rule px-6 sm:px-10 py-5 flex flex-col sm:flex-row gap-3 items-center justify-between shrink-0 mt-auto bg-lp-bg text-center">
        <div className="font-mono text-[11px] text-lp-ink-rule tracking-[2px] select-none">R.A.G.E // 2025</div>
        <div className="font-sans text-[11px] text-lp-ink-ghost font-normal select-none">Rarely Appreciated Genius Entity</div>
      </footer>
    </div>
  );
}

