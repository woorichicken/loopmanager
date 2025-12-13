import { Terminal } from 'lucide-react';
import { useEffect, useRef } from 'react';
import clsx from 'clsx';

interface LogEntry {
  timestamp: string;
  message: string;
  type: 'info' | 'error' | 'success';
}

interface LogConsoleProps {
  logs: LogEntry[];
}

export function LogConsole({ logs }: LogConsoleProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const shouldAutoScrollRef = useRef(true);

  // Check scroll position on scroll event
  const handleScroll = () => {
    if (!containerRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = containerRef.current;
    
    // If user is within 50px of bottom, enable auto-scroll. Otherwise disable.
    const isNearBottom = scrollHeight - scrollTop - clientHeight < 50;
    shouldAutoScrollRef.current = isNearBottom;
  };

  useEffect(() => {
    if (shouldAutoScrollRef.current && containerRef.current) {
      const { scrollHeight, clientHeight } = containerRef.current;
      // Use scrollTo instead of scrollIntoView to avoid scrolling the main window
      containerRef.current.scrollTo({
        top: scrollHeight - clientHeight,
        behavior: 'smooth'
      });
    }
  }, [logs]);

  return (
    <div className="flex-1 min-h-[400px] h-[500px] bg-[#0c0c0c] border border-zinc-800 rounded-xl flex flex-col overflow-hidden font-mono text-sm shadow-2xl">
      <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-800 bg-zinc-900/50">
        <div className="flex items-center gap-2 text-zinc-400">
          <Terminal className="w-4 h-4" />
          <span>Agent Logs</span>
        </div>
        <div className="flex gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full bg-red-500/20 border border-red-500/50" />
          <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/20 border border-yellow-500/50" />
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/20 border border-emerald-500/50" />
        </div>
      </div>
      
      <div 
        ref={containerRef}
        className="flex-1 p-4 overflow-y-auto space-y-2 custom-scrollbar" 
        onScroll={handleScroll}
      >
        {logs.length === 0 && (
          <div className="text-zinc-600 italic">No logs generated yet...</div>
        )}
        {logs.map((log, i) => (
          <div key={i} className="flex gap-3 animate-in fade-in slide-in-from-left-2 duration-300">
            <span className="text-zinc-600 shrink-0 select-none">
              {new Date(log.timestamp).toLocaleTimeString()}
            </span>
            <span className={clsx(
              "break-all",
              log.type === 'error' ? "text-red-400" :
              log.type === 'success' ? "text-emerald-400" :
              "text-zinc-300"
            )}>
              {log.type === 'success' && '✨ '}
              {log.type === 'error' && '❌ '}
              {log.type === 'info' && '> '}
              {log.message}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
