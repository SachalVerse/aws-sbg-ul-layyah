'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';

interface LogEntry {
  type: 'input' | 'output' | 'system' | 'error' | 'success';
  text: string | React.ReactNode;
}

export default function InteractiveTerminal() {
  const [inputVal, setInputVal] = useState('');
  const [history, setHistory] = useState<LogEntry[]>([
    {
      type: 'system',
      text: (
        <div>
          <div className="text-[#F1671D] font-black text-sm">
            AWS STUDENT BUILDER GROUP // UNIVERSITY OF LAYYAH [CLI v2.6]
          </div>
          <div className="text-gray-400 text-xs mt-1">
            Type <span className="text-[#4AA3EC] font-bold">help</span> or tap any quick command below to explore the chapter.
          </div>
        </div>
      ),
    },
  ]);

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    // Scroll only the internal terminal container, NEVER the browser window!
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = scrollContainerRef.current.scrollHeight;
    }
  }, [history]);

  const executeCommand = (cmd: string) => {
    const cleanCmd = cmd.trim().toLowerCase();
    if (!cleanCmd) return;

    const newHistory: LogEntry[] = [
      ...history,
      { type: 'input', text: `visitor@aws-layyah:~$ ${cmd}` },
    ];

    switch (cleanCmd) {
      case 'help':
        newHistory.push({
          type: 'output',
          text: (
            <div className="space-y-1 text-xs">
              <div className="text-yellow-400 font-bold mb-1">Available System Commands:</div>
              <div><span className="text-[#4AA3EC] font-bold w-24 inline-block">events</span> - View upcoming workshops, buildathons & talks</div>
              <div><span className="text-[#4AA3EC] font-bold w-24 inline-block">register</span> - Open event pass registration gateway</div>
              <div><span className="text-[#4AA3EC] font-bold w-24 inline-block">tracks</span> - Inspect cloud curricula (Architecture, DevOps, AI)</div>
              <div><span className="text-[#4AA3EC] font-bold w-24 inline-block">badges</span> - View student passport badges & XP ranks</div>
              <div><span className="text-[#4AA3EC] font-bold w-24 inline-block">stats</span> - Output real-time chapter metrics & impact</div>
              <div><span className="text-[#4AA3EC] font-bold w-24 inline-block">whoami</span> - Check current session / builder ID status</div>
              <div><span className="text-[#4AA3EC] font-bold w-24 inline-block">clear</span> - Clear the terminal output window</div>
            </div>
          ),
        });
        break;

      case 'events':
        newHistory.push({
          type: 'success',
          text: (
            <div className="space-y-2 text-xs">
              <div className="text-green-400 font-bold">✦ Active Chapter Schedule:</div>
              <div className="p-2 bg-white/5 border border-white/10">
                <span className="text-[#F1671D] font-bold">[NEXT UP]</span> AWS Cloud 101: EC2 to Serverless
                <br /><span className="text-gray-400">Location: Main Auditorium • Capacity: 100 • Pass: Required</span>
              </div>
              <div className="p-2 bg-white/5 border border-white/10">
                <span className="text-blue-400 font-bold">[BUILDATHON]</span> 24h Cloud Challenge Layyah 2026
                <br /><span className="text-gray-400">Quarterly Buildathon with AWS Swag & Exam Vouchers</span>
              </div>
            </div>
          ),
        });
        break;

      case 'register':
        newHistory.push({
          type: 'output',
          text: (
            <div className="text-xs">
              <div className="text-[#F1671D] font-bold mb-1">Admission Pass Registration:</div>
              <div className="text-gray-300 mb-2">Registration is 100% free for all University of Layyah students.</div>
              <Link
                href="/register"
                className="inline-block px-3 py-1 bg-[#F1671D] text-white font-bold text-xs uppercase border border-white shadow-[2px_2px_0px_#fff]"
              >
                Go to Registration Form →
              </Link>
            </div>
          ),
        });
        break;

      case 'tracks':
        newHistory.push({
          type: 'output',
          text: (
            <div className="space-y-1.5 text-xs">
              <div className="text-cyan-400 font-bold">Triple Track Cloud Accelerator:</div>
              <div>☁️ <span className="font-bold text-white">01. Cloud Architecture:</span> EC2, S3, RDS, VPC & Multi-tier Web Apps</div>
              <div>⚡ <span className="font-bold text-white">02. DevOps & Infrastructure:</span> Docker, ECS, CloudFormation & CI/CD</div>
              <div>🤖 <span className="font-bold text-white">03. Serverless & AI:</span> Lambda, DynamoDB, Amazon Bedrock & Generative AI</div>
            </div>
          ),
        });
        break;

      case 'badges':
        newHistory.push({
          type: 'output',
          text: (
            <div className="space-y-1 text-xs">
              <div className="text-purple-400 font-bold">Student Passport Badges & Ranks:</div>
              <div>☁️ <span className="text-white font-bold">Cloud Novice:</span> Joined chapter and claimed digital passport</div>
              <div>🖥️ <span className="text-white font-bold">Compute Master:</span> Attended 2+ EC2/Lambda compute workshops</div>
              <div>🗄️ <span className="text-white font-bold">Storage Guru:</span> Built S3/DynamoDB storage workloads</div>
              <div>🔐 <span className="text-white font-bold">Security Scout:</span> Passed IAM & Zero-Trust security lab</div>
              <div>🤖 <span className="text-white font-bold">AI Explorer:</span> Deployed Amazon Bedrock generative AI app</div>
              <div>⚡ <span className="text-white font-bold">DevOps Star:</span> Mastered automated CI/CD deployment</div>
            </div>
          ),
        });
        break;

      case 'stats':
        newHistory.push({
          type: 'success',
          text: (
            <div className="grid grid-cols-3 gap-2 text-xs py-1">
              <div className="p-2 bg-white/5 border border-white/10 text-center">
                <div className="text-base font-black text-[#F1671D]">1,100+</div>
                <div className="text-[10px] text-gray-400">STUDENTS</div>
              </div>
              <div className="p-2 bg-white/5 border border-white/10 text-center">
                <div className="text-base font-black text-[#4AA3EC]">8+</div>
                <div className="text-[10px] text-gray-400">EVENTS HELD</div>
              </div>
              <div className="p-2 bg-white/5 border border-white/10 text-center">
                <div className="text-base font-black text-green-400">100%</div>
                <div className="text-[10px] text-gray-400">FREE ENTRY</div>
              </div>
            </div>
          ),
        });
        break;

      case 'whoami':
        newHistory.push({
          type: 'output',
          text: (
            <div className="text-xs text-gray-300">
              Identity: <span className="text-white font-bold">Guest Student Explorer</span>
              <br />Session: <span className="text-[#F1671D] font-mono">ANONYMOUS_EXPLORER_SESSION</span>
              <br />Want a permanent profile? <Link href="/create-passport" className="text-[#4AA3EC] underline">Create Your Passport</Link>
            </div>
          ),
        });
        break;

      case 'clear':
        setHistory([]);
        setInputVal('');
        return;

      default:
        newHistory.push({
          type: 'error',
          text: (
            <span className="text-red-400 text-xs">
              command not found: {cmd}. Type <span className="text-white font-bold">help</span> to view supported commands.
            </span>
          ),
        });
        break;
    }

    setHistory(newHistory);
    setInputVal('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    executeCommand(inputVal);
  };

  const quickCommands = ['help', 'events', 'register', 'tracks', 'badges', 'stats', 'clear'];

  return (
    <div className="border-3 border-black bg-[#15151A] text-white shadow-[6px_6px_0px_#15151A] overflow-hidden font-mono">
      {/* Terminal Titlebar */}
      <div className="bg-[#1C1C26] px-4 py-2.5 border-b-2 border-black flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-[#ff5f56] inline-block border border-black/40" />
          <span className="w-3 h-3 rounded-full bg-[#ffbd2e] inline-block border border-black/40" />
          <span className="w-3 h-3 rounded-full bg-[#27c93f] inline-block border border-black/40" />
          <span className="text-xs font-bold text-gray-300 ml-2 tracking-wide">
            aws-builder-terminal ~ zsh
          </span>
        </div>
        <span className="text-[10px] text-gray-500 hidden sm:inline">
          REGION: ap-south-1
        </span>
      </div>

      {/* Terminal Screen */}
      <div
        ref={scrollContainerRef}
        className="p-4 md:p-6 min-h-[220px] max-h-[340px] overflow-y-auto space-y-3 text-xs leading-relaxed"
        onClick={() => inputRef.current?.focus()}
      >
        {history.map((entry, i) => (
          <div key={i}>
            {entry.type === 'input' ? (
              <div className="text-gray-400 font-bold">{entry.text}</div>
            ) : (
              <div>{entry.text}</div>
            )}
          </div>
        ))}
      </div>

      {/* Interactive Command Input */}
      <form onSubmit={handleSubmit} className="border-t-2 border-black/60 bg-[#101015] p-3 flex items-center gap-2">
        <span className="text-[#F1671D] font-bold text-xs shrink-0 select-none">
          visitor@aws-layyah:~$
        </span>
        <input
          ref={inputRef}
          type="text"
          value={inputVal}
          onChange={(e) => setInputVal(e.target.value)}
          placeholder="type a command (e.g. help, events, tracks)..."
          className="bg-transparent border-none text-white text-xs font-mono w-full focus:outline-none"
        />
        <button
          type="submit"
          className="px-3 py-1 bg-[#F1671D] hover:bg-[#d45815] text-white text-[11px] font-bold uppercase transition-colors shrink-0"
        >
          EXECUTE
        </button>
      </form>

      {/* Quick Pills for Mobile & Fast Interaction */}
      <div className="bg-[#1C1C26] px-3 py-2 border-t border-black/40 flex items-center gap-2 flex-wrap">
        <span className="text-[10px] text-gray-400 font-bold uppercase mr-1">QUICK:</span>
        {quickCommands.map((cmd) => (
          <button
            key={cmd}
            type="button"
            onClick={() => executeCommand(cmd)}
            className="text-[11px] px-2 py-0.5 bg-white/5 hover:bg-[#F1671D] text-gray-300 hover:text-white border border-white/20 transition-all cursor-pointer"
          >
            {cmd}
          </button>
        ))}
      </div>
    </div>
  );
}
