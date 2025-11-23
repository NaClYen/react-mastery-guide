import { useEffect, useRef } from "react";
import { cn } from "../lib/utils";

export interface LogEntry {
    id: string;
    message: string;
    timestamp: number;
    type: 'info' | 'render' | 'effect' | 'warn';
}

interface LogViewerProps {
    logs: LogEntry[];
    className?: string;
    onClear?: () => void;
}

export function LogViewer({ logs, className, onClear }: LogViewerProps) {
    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [logs]);

    return (
        <div className={cn("bg-slate-900 rounded-lg overflow-hidden flex flex-col text-xs font-mono h-48", className)}>
            <div className="flex items-center justify-between px-3 py-2 bg-slate-800 border-b border-slate-700">
                <span className="text-slate-400">Console / Render Log</span>
                {onClear && (
                    <button
                        onClick={onClear}
                        className="text-slate-500 hover:text-slate-300 transition-colors"
                    >
                        Clear
                    </button>
                )}
            </div>
            <div
                ref={scrollRef}
                className="flex-1 overflow-y-auto p-3 space-y-1"
            >
                {logs.length === 0 && (
                    <div className="text-slate-600 italic">No logs yet...</div>
                )}
                {logs.map((log) => (
                    <div key={log.id} className="flex gap-2">
                        <span className="text-slate-500 shrink-0">
                            {new Date(log.timestamp).toLocaleTimeString().split(' ')[0]}
                        </span>
                        <span className={cn(
                            "break-all",
                            log.type === 'render' && "text-blue-400",
                            log.type === 'effect' && "text-purple-400",
                            log.type === 'warn' && "text-yellow-400",
                            log.type === 'info' && "text-slate-300",
                        )}>
                            {log.message}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
}
