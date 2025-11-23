import { useState, useCallback } from "react";
import type { LogEntry } from "../components/LogViewer";

export function useLog() {
    const [logs, setLogs] = useState<LogEntry[]>([]);

    const addLog = useCallback((message: string, type: LogEntry['type'] = 'info') => {
        setLogs(prev => [...prev, {
            id: Math.random().toString(36).slice(2),
            message,
            timestamp: Date.now(),
            type
        }]);
    }, []);

    const clearLogs = useCallback(() => {
        setLogs([]);
    }, []);

    return { logs, addLog, clearLogs };
}
