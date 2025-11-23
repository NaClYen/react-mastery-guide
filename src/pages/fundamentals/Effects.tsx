import { useEffect, useState } from "react";
import type { LogEntry } from "../../components/LogViewer";
import { SplitScreen } from "../../components/SplitScreen";
import { LogViewer } from "../../components/LogViewer";
import { useLog } from "../../hooks/useLog";

export function EffectsModule() {
    return (
        <div className="space-y-8">
            <div>
                <h2 className="text-3xl font-bold text-slate-900">Effects & Lifecycle</h2>
                <p className="text-slate-600 mt-2">
                    Mastering <code>useEffect</code> dependencies and cleanup functions.
                </p>
            </div>

            <SplitScreen
                left={<InfiniteLoopEffect />}
                right={<CorrectDependencyEffect />}
                leftTitle="Missing Dependency (Stale Closure)"
                rightTitle="Correct Dependency"
                leftCode={INFINITE_LOOP_CODE}
                rightCode={CORRECT_DEP_CODE}
            />

            <div className="mt-12">
                <h3 className="text-2xl font-bold text-slate-900 mb-4">Cleanup Functions</h3>
                <p className="text-slate-600 mb-6">
                    Always clean up side effects like timers or event listeners to prevent memory leaks and unexpected behavior.
                </p>
                <SplitScreen
                    left={<NoCleanupEffect />}
                    right={<CleanupEffect />}
                    leftTitle="No Cleanup (Buggy)"
                    rightTitle="With Cleanup (Safe)"
                    leftCode={NO_CLEANUP_CODE}
                    rightCode={CLEANUP_CODE}
                />
            </div>
        </div>
    );
}

function InfiniteLoopEffect() {
    const { logs, addLog } = useLog();
    const [count, setCount] = useState(0);

    useEffect(() => {
        // BAD: Using a value from state but not including it in dependencies
        // OR: Updating state in effect without dependency control (can cause infinite loops if not careful)

        // Here we demonstrate a "Stale Closure" problem or just a simple effect trigger
        const timer = setInterval(() => {
            addLog(`Interval tick. Count is: ${count} (STALE!)`, 'warn');
        }, 1000);

        return () => clearInterval(timer);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []); // Empty dependency array means 'count' inside is always 0

    return (
        <div className="space-y-4">
            <div className="text-2xl font-bold">Count: {count}</div>
            <button
                onClick={() => setCount(c => c + 1)}
                className="px-3 py-1 bg-blue-100 text-blue-700 rounded"
            >
                Increment
            </button>
            <LogViewer logs={logs} className="h-48" />
        </div>
    );
}

function CorrectDependencyEffect() {
    const { logs, addLog } = useLog();
    const [count, setCount] = useState(0);

    useEffect(() => {
        // GOOD: We include 'count' in the dependency array because we use it inside the effect.
        // This ensures the effect re-runs whenever 'count' changes, keeping the closure fresh.

        // Note: For intervals specifically, you might often use a ref or functional update (setCount(c => c + 1)) 
        // to avoid resetting the timer on every change. But here, we are demonstrating how dependency arrays work.

        const timer = setInterval(() => {
            addLog(`Interval tick. Count is: ${count} (Fresh)`, 'render');
        }, 1000);

        return () => clearInterval(timer);
    }, [count, addLog]); // Restart interval when count changes

    return (
        <div className="space-y-4">
            <div className="text-2xl font-bold">Count: {count}</div>
            <button
                onClick={() => setCount(c => c + 1)}
                className="px-3 py-1 bg-blue-100 text-blue-700 rounded"
            >
                Increment
            </button>
            <LogViewer logs={logs} className="h-48" />
        </div>
    );
}

function NoCleanupEffect() {
    const { logs, addLog } = useLog();
    const [show, setShow] = useState(false);

    return (
        <div className="space-y-4">
            <button
                onClick={() => setShow(!show)}
                className="px-3 py-1 bg-slate-200 rounded"
            >
                Toggle Component
            </button>
            {show && <NoCleanupChild logs={logs} addLog={addLog} />}
            <LogViewer logs={logs} className="h-48" />
        </div>
    );
}

function NoCleanupChild({ addLog }: { logs: LogEntry[], addLog: (message: string, type?: LogEntry['type']) => void }) {
    useEffect(() => {
        addLog("Component Mounted", 'info');

        const handleMove = () => {
            // This will keep logging even after component unmounts!
            console.log("Mouse moved (Zombie listener)");
        };

        window.addEventListener('mousemove', handleMove);

        // BAD: No cleanup function returned
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return <div className="p-4 bg-red-50 text-red-800 rounded">I attach a global listener but don't remove it! Check console.</div>;
}

function CleanupEffect() {
    const { logs, addLog } = useLog();
    const [show, setShow] = useState(false);

    return (
        <div className="space-y-4">
            <button
                onClick={() => setShow(!show)}
                className="px-3 py-1 bg-slate-200 rounded"
            >
                Toggle Component
            </button>
            {show && <CleanupChild logs={logs} addLog={addLog} />}
            <LogViewer logs={logs} className="h-48" />
        </div>
    );
}

function CleanupChild({ addLog }: { logs: LogEntry[], addLog: (message: string, type?: LogEntry['type']) => void }) {
    useEffect(() => {
        addLog("Component Mounted", 'info');

        const handleMove = () => {
            // console.log("Mouse moved (Safe listener)");
        };

        window.addEventListener('mousemove', handleMove);

        // GOOD: Cleanup function
        return () => {
            window.removeEventListener('mousemove', handleMove);
            addLog("Component Unmounted & Cleaned up", 'info');
        };
    }, [addLog]);

    return <div className="p-4 bg-emerald-50 text-emerald-800 rounded">I clean up after myself.</div>;
}

const INFINITE_LOOP_CODE = `function InfiniteLoopEffect() {
    const { logs, addLog } = useLog();
    const [count, setCount] = useState(0);

    useEffect(() => {
        // ❌ BAD: Using 'count' but not listing it in dependencies
        // This creates a "Stale Closure" where count is always 0 inside the effect.
        
        const timer = setInterval(() => {
            addLog(\`Interval tick. Count is: \${count} (STALE!)\`, 'warn');
        }, 1000);

        return () => clearInterval(timer);
    }, []); // ❌ Empty dependency array means effect only runs once

    return (
        <div className="space-y-4">
            <div className="text-2xl font-bold">Count: {count}</div>
            <button
                onClick={() => setCount(c => c + 1)}
                className="px-3 py-1 bg-blue-100 text-blue-700 rounded"
            >
                Increment
            </button>
            <LogViewer logs={logs} className="h-48" />
        </div>
    );
}`;

const CORRECT_DEP_CODE = `function CorrectDependencyEffect() {
    const { logs, addLog } = useLog();
    const [count, setCount] = useState(0);

    useEffect(() => {
        // ✅ GOOD: We list 'count' as a dependency.
        // The effect re-runs whenever 'count' changes, ensuring fresh values.
        
        const timer = setInterval(() => {
            addLog(\`Interval tick. Count is: \${count} (Fresh)\`, 'render');
        }, 1000);

        return () => clearInterval(timer);
    }, [count]); // ✅ Re-run effect when count changes

    return (
        <div className="space-y-4">
            <div className="text-2xl font-bold">Count: {count}</div>
            <button
                onClick={() => setCount(c => c + 1)}
                className="px-3 py-1 bg-blue-100 text-blue-700 rounded"
            >
                Increment
            </button>
            <LogViewer logs={logs} className="h-48" />
        </div>
    );
}`;

const NO_CLEANUP_CODE = `function NoCleanupChild({ addLog }: { logs: any, addLog: any }) {
    useEffect(() => {
        addLog("Component Mounted", 'info');

        const handleMove = () => {
            // ❌ This will keep running even after the component is removed!
            console.log("Mouse moved (Zombie listener)");
        };

        window.addEventListener('mousemove', handleMove);

        // ❌ BAD: No cleanup function returned.
        // This causes memory leaks and unexpected behavior.
    }, []);

    return <div className="p-4 bg-red-50 text-red-800 rounded">I attach a global listener but don't remove it! Check console.</div>;
}`;

const CLEANUP_CODE = `function CleanupChild({ addLog }: { logs: any, addLog: any }) {
    useEffect(() => {
        addLog("Component Mounted", 'info');

        const handleMove = () => {
            // console.log("Mouse moved (Safe listener)");
        };

        window.addEventListener('mousemove', handleMove);

        // ✅ GOOD: Return a cleanup function.
        // React calls this before re-running the effect or unmounting.
        return () => {
            window.removeEventListener('mousemove', handleMove);
            addLog("Component Unmounted & Cleaned up", 'info');
        };
    }, []);

    return <div className="p-4 bg-emerald-50 text-emerald-800 rounded">I clean up after myself.</div>;
}`;
