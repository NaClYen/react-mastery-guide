import { useState, useEffect, useDebugValue } from "react";
import { SplitScreen } from "../../components/SplitScreen";
import { LogViewer } from "../../components/LogViewer";
import { useLog } from "../../hooks/useLog";

export function CustomHooksModule() {
    return (
        <div className="space-y-8">
            <div>
                <h2 className="text-3xl font-bold text-slate-900">Custom Hooks</h2>
                <p className="text-slate-600 mt-2">
                    Extracting reusable logic into hooks and debugging them.
                </p>
            </div>

            <SplitScreen
                left={<DuplicatedLogic />}
                right={<ExtractedLogic />}
                leftTitle="Duplicated Logic (Messy)"
                rightTitle="Custom Hook (Clean)"
                leftCode={DUPLICATED_LOGIC_CODE}
                rightCode={EXTRACTED_LOGIC_CODE}
            />
        </div>
    );
}

// --- Custom Hook with Debug Value ---

function useOnlineStatus() {
    const [isOnline, setIsOnline] = useState(navigator.onLine);

    useEffect(() => {
        const handleOnline = () => setIsOnline(true);
        const handleOffline = () => setIsOnline(false);
        window.addEventListener('online', handleOnline);
        window.addEventListener('offline', handleOffline);
        return () => {
            window.removeEventListener('online', handleOnline);
            window.removeEventListener('offline', handleOffline);
        };
    }, []);

    // Shows up in React DevTools!
    useDebugValue(isOnline ? 'Online' : 'Offline');

    return isOnline;
}

// --- Components ---

function DuplicatedLogic() {
    const { logs, addLog } = useLog();
    const [isOnline, setIsOnline] = useState(navigator.onLine);

    useEffect(() => {
        const handleOnline = () => {
            setIsOnline(true);
            addLog("Network status: Online", 'info');
        };
        const handleOffline = () => {
            setIsOnline(false);
            addLog("Network status: Offline", 'warn');
        };
        window.addEventListener('online', handleOnline);
        window.addEventListener('offline', handleOffline);
        return () => {
            window.removeEventListener('online', handleOnline);
            window.removeEventListener('offline', handleOffline);
        };
    }, [addLog]);

    return (
        <div className="space-y-4">
            <div className={`p-4 rounded font-bold ${isOnline ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                {isOnline ? "You are Online" : "You are Offline"}
            </div>
            <p className="text-sm text-slate-500">
                Try disconnecting your internet to see the change.
            </p>
            <LogViewer logs={logs} className="h-32" />
        </div>
    );
}

function ExtractedLogic() {
    const { logs } = useLog();
    const isOnline = useOnlineStatus();

    return (
        <div className="space-y-4">
            <div className={`p-4 rounded font-bold ${isOnline ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                {isOnline ? "You are Online" : "You are Offline"}
            </div>
            <p className="text-sm text-slate-500">
                Logic extracted to <code>useOnlineStatus</code> hook.
            </p>
            <LogViewer logs={logs} className="h-32" />
        </div>
    );
}

const DUPLICATED_LOGIC_CODE = `function DuplicatedLogic() {
    const { logs, addLog } = useLog();
    const [isOnline, setIsOnline] = useState(navigator.onLine);

    useEffect(() => {
        const handleOnline = () => {
            setIsOnline(true);
            addLog("Network status: Online", 'info');
        };
        const handleOffline = () => {
            setIsOnline(false);
            addLog("Network status: Offline", 'warn');
        };
        window.addEventListener('online', handleOnline);
        window.addEventListener('offline', handleOffline);
        return () => {
            window.removeEventListener('online', handleOnline);
            window.removeEventListener('offline', handleOffline);
        };
    }, [addLog]);

    return (
        <div className="space-y-4">
            <div className={\`p-4 rounded font-bold \${isOnline ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}\`}>
                {isOnline ? "You are Online" : "You are Offline"}
            </div>
            <p className="text-sm text-slate-500">
                Try disconnecting your internet to see the change.
            </p>
            <LogViewer logs={logs} className="h-32" />
        </div>
    );
}`;

const EXTRACTED_LOGIC_CODE = `function useOnlineStatus() {
    const [isOnline, setIsOnline] = useState(navigator.onLine);

    useEffect(() => {
        const handleOnline = () => setIsOnline(true);
        const handleOffline = () => setIsOnline(false);
        window.addEventListener('online', handleOnline);
        window.addEventListener('offline', handleOffline);
        return () => {
            window.removeEventListener('online', handleOnline);
            window.removeEventListener('offline', handleOffline);
        };
    }, []);

    // Shows up in React DevTools!
    useDebugValue(isOnline ? 'Online' : 'Offline');

    return isOnline;
}

function ExtractedLogic() {
    const { logs } = useLog();
    const isOnline = useOnlineStatus();

    return (
        <div className="space-y-4">
            <div className={\`p-4 rounded font-bold \${isOnline ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}\`}>
                {isOnline ? "You are Online" : "You are Offline"}
            </div>
            <p className="text-sm text-slate-500">
                Logic extracted to <code>useOnlineStatus</code> hook.
            </p>
            <LogViewer logs={logs} className="h-32" />
        </div>
    );
}`;
