import React, { useRef, useEffect } from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import { LogEntry } from '@/lib/simulation';
import { Terminal as TerminalIcon, AlertCircle, CheckCircle, Info, Cpu } from 'lucide-react';

interface TerminalProps {
  logs: LogEntry[];
  className?: string;
}

export function Terminal({ logs, className }: TerminalProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  const getIcon = (source: LogEntry['source']) => {
    switch(source) {
      case 'Orchestrator': return <TerminalIcon className="w-3 h-3 text-blue-400" />;
      case 'LLM-Engine': return <Cpu className="w-3 h-3 text-purple-400" />;
      case 'Toolchain': return <Info className="w-3 h-3 text-cyan-400" />;
      case 'Feedback-Loop': return <AlertCircle className="w-3 h-3 text-amber-400" />;
      case 'System': return <CheckCircle className="w-3 h-3 text-green-400" />;
      default: return <Info className="w-3 h-3 text-gray-400" />;
    }
  };

  const getColor = (level: LogEntry['level']) => {
    switch(level) {
      case 'error': return 'text-red-400';
      case 'warn': return 'text-amber-400';
      case 'success': return 'text-green-400';
      case 'debug': return 'text-gray-500';
      default: return 'text-gray-300';
    }
  };

  return (
    <div className={cn("flex flex-col h-full bg-[hsl(var(--color-terminal-bg))] border border-border rounded-md overflow-hidden font-mono text-sm", className)}>
      <div className="flex items-center px-4 py-2 bg-muted/50 border-b border-border">
        <TerminalIcon className="w-4 h-4 mr-2 text-muted-foreground" />
        <span className="text-xs font-semibold text-muted-foreground tracking-wider">SYSTEM_LOGS_STREAM</span>
        <div className="ml-auto flex space-x-1">
          <div className="w-2 h-2 rounded-full bg-red-500/50" />
          <div className="w-2 h-2 rounded-full bg-yellow-500/50" />
          <div className="w-2 h-2 rounded-full bg-green-500/50" />
        </div>
      </div>
      
      <ScrollArea className="flex-1 p-4" ref={scrollRef}>
        <div className="space-y-1">
          {logs.length === 0 && (
            <div className="text-muted-foreground italic text-center py-10 opacity-50">
              Waiting for system events...
            </div>
          )}
          {logs.map((log) => (
            <div key={log.id} className="flex items-start gap-2 hover:bg-white/5 p-0.5 rounded">
              <span className="text-muted-foreground text-[10px] w-16 shrink-0 pt-0.5 font-mono opacity-60">
                {log.timestamp}
              </span>
              <span className="shrink-0 pt-0.5" title={log.source}>
                {getIcon(log.source)}
              </span>
              <span className={cn("break-all leading-tight", getColor(log.level))}>
                <span className="font-bold opacity-75 mr-2">[{log.source}]</span>
                {log.message}
              </span>
            </div>
          ))}
          <div ref={bottomRef} />
        </div>
      </ScrollArea>
    </div>
  );
}
