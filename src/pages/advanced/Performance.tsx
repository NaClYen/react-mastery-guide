import { useState, useMemo, useCallback, memo, useRef, useEffect } from "react";
import { SplitScreen } from "../../components/SplitScreen";
import { LogViewer } from "../../components/LogViewer";
import { useLog } from "../../hooks/useLog";

export function PerformanceModule() {
    return (
        <div className="space-y-8">
            <div>
                <h2 className="text-3xl font-bold text-slate-900">Performance Optimization</h2>
                <p className="text-slate-600 mt-2">
                    Preventing wasted renders and expensive calculations with <code>useMemo</code> and <code>useCallback</code>.
                </p>
            </div>

            <SplitScreen
                left={<ExpensiveCalculation />}
                right={<MemoizedCalculation />}
                leftTitle="Expensive Calc (Every Render)"
                rightTitle="useMemo (Cached)"
                leftCode={EXPENSIVE_CALC_CODE}
                rightCode={MEMOIZED_CALC_CODE}
            />

            <div className="mt-12">
                <h3 className="text-2xl font-bold text-slate-900 mb-4">Referential Equality & Callbacks</h3>
                <p className="text-slate-600 mb-6">
                    Passing a new function to a memoized child breaks optimization. Use <code>useCallback</code> to stabilize the function reference.
                </p>
                <SplitScreen
                    left={<BrokenMemoization />}
                    right={<CorrectMemoization />}
                    leftTitle="Unstable Callback (Breaks Memo)"
                    rightTitle="useCallback (Stable)"
                    leftCode={BROKEN_MEMO_CODE}
                    rightCode={CORRECT_MEMO_CODE}
                />
            </div>
        </div>
    );
}

// --- useMemo ---

import type { LogEntry } from "../../components/LogViewer";

function expensiveMath(n: number, addLog: (message: string, type?: LogEntry['type']) => void) {
    addLog(`Running expensive math for ${n}...`, 'warn');
    let result = 0;
    for (let i = 0; i < 10000000; i++) {
        result += n;
    }
    return result;
}

function ExpensiveCalculation() {
    const { logs, addLog } = useLog();
    const [count, setCount] = useState(0);
    const [text, setText] = useState("");

    // BAD: Runs on every render, even when only 'text' changes!
    const result = expensiveMath(count, addLog);

    return (
        <div className="space-y-4">
            <div className="p-4 bg-slate-100 rounded">
                <p className="font-bold">Result: {result}</p>
            </div>
            <div className="flex gap-2">
                <button
                    onClick={() => setCount(c => c + 1)}
                    className="px-3 py-1 bg-blue-100 text-blue-700 rounded"
                >
                    Increment Count
                </button>
                <input
                    value={text}
                    onChange={e => setText(e.target.value)}
                    placeholder="Type here (triggers render)"
                    className="border p-1 rounded"
                />
            </div>
            <LogViewer logs={logs} className="h-32" />
        </div>
    );
}

function MemoizedCalculation() {
    const { logs, addLog } = useLog();
    const [count, setCount] = useState(0);
    const [text, setText] = useState("");

    // GOOD: Only runs when 'count' changes
    const result = useMemo(() => {
        return expensiveMath(count, addLog);
    }, [count, addLog]);

    return (
        <div className="space-y-4">
            <div className="p-4 bg-slate-100 rounded">
                <p className="font-bold">Result: {result}</p>
            </div>
            <div className="flex gap-2">
                <button
                    onClick={() => setCount(c => c + 1)}
                    className="px-3 py-1 bg-emerald-100 text-emerald-700 rounded"
                >
                    Increment Count
                </button>
                <input
                    value={text}
                    onChange={e => setText(e.target.value)}
                    placeholder="Type here (safe)"
                    className="border p-1 rounded"
                />
            </div>
            <LogViewer logs={logs} className="h-32" />
        </div>
    );
}

// --- useCallback ---

const Child = memo(({ onClick, label }: { onClick: () => void, label: string }) => {
    // This log will show if the component re-renders
    // We can't easily access the parent's addLog here without prop drilling, 
    // so we'll just flash the DOM or log to console/alert for demo, 
    // OR we can pass a log function.

    // Let's assume we want to visualize it. We can use a ref to count renders.
    // Let's assume we want to visualize it. We can use a ref to count renders.
    // Let's assume we want to visualize it. We can use a ref to count renders.
    const renders = useRef(0);
    
    useEffect(() => {
        renders.current++;
    });

    return (
        <div className="p-4 border border-slate-300 rounded bg-white">
            <div className="flex justify-between items-center">
                <span>{label}</span>
                {/* eslint-disable-next-line */}
                <span className="text-xs bg-slate-100 px-2 py-1 rounded">Renders: {renders.current}</span>
            </div>
            <button onClick={onClick} className="mt-2 px-3 py-1 bg-slate-200 rounded text-sm">
                Click Me
            </button>
        </div>
    );
});

function BrokenMemoization() {
    const { logs, addLog } = useLog();
    const [count, setCount] = useState(0);

    // BAD: Function recreated on every render
    const handleClick = () => {
        addLog("Child clicked", 'info');
    };

    return (
        <div className="space-y-4">
            <div className="p-4 bg-slate-50 rounded">Parent Count: {count}</div>
            <button
                onClick={() => setCount(c => c + 1)}
                className="px-3 py-1 bg-red-100 text-red-700 rounded"
            >
                Re-render Parent
            </button>

            <Child onClick={handleClick} label="Child (Re-renders)" />

            <LogViewer logs={logs} className="h-32" />
        </div>
    );
}

function CorrectMemoization() {
    const { logs, addLog } = useLog();
    const [count, setCount] = useState(0);

    // GOOD: Function reference stable across renders
    const handleClick = useCallback(() => {
        addLog("Child clicked", 'info');
    }, [addLog]);

    return (
        <div className="space-y-4">
            <div className="p-4 bg-slate-50 rounded">Parent Count: {count}</div>
            <button
                onClick={() => setCount(c => c + 1)}
                className="px-3 py-1 bg-emerald-100 text-emerald-700 rounded"
            >
                Re-render Parent
            </button>

            <Child onClick={handleClick} label="Child (Memoized)" />

            <LogViewer logs={logs} className="h-32" />
        </div>
    );
}

const EXPENSIVE_CALC_CODE = `function expensiveMath(n: number, addLog: any) {
    addLog(\`Running expensive math for \${n}...\`, 'warn');
    let result = 0;
    for (let i = 0; i < 10000000; i++) {
        result += n;
    }
    return result;
}

function ExpensiveCalculation() {
    const { logs, addLog } = useLog();
    const [count, setCount] = useState(0);
    const [text, setText] = useState("");

    // BAD: Runs on every render, even when only 'text' changes!
    const result = expensiveMath(count, addLog);

    return (
        <div className="space-y-4">
            <div className="p-4 bg-slate-100 rounded">
                <p className="font-bold">Result: {result}</p>
            </div>
            <div className="flex gap-2">
                <button
                    onClick={() => setCount(c => c + 1)}
                    className="px-3 py-1 bg-blue-100 text-blue-700 rounded"
                >
                    Increment Count
                </button>
                <input
                    value={text}
                    onChange={e => setText(e.target.value)}
                    placeholder="Type here (triggers render)"
                    className="border p-1 rounded"
                />
            </div>
            <LogViewer logs={logs} className="h-32" />
        </div>
    );
}`;

const MEMOIZED_CALC_CODE = `function MemoizedCalculation() {
    const { logs, addLog } = useLog();
    const [count, setCount] = useState(0);
    const [text, setText] = useState("");

    // GOOD: Only runs when 'count' changes
    const result = useMemo(() => {
        return expensiveMath(count, addLog);
    }, [count, addLog]);

    return (
        <div className="space-y-4">
            <div className="p-4 bg-slate-100 rounded">
                <p className="font-bold">Result: {result}</p>
            </div>
            <div className="flex gap-2">
                <button
                    onClick={() => setCount(c => c + 1)}
                    className="px-3 py-1 bg-emerald-100 text-emerald-700 rounded"
                >
                    Increment Count
                </button>
                <input
                    value={text}
                    onChange={e => setText(e.target.value)}
                    placeholder="Type here (safe)"
                    className="border p-1 rounded"
                />
            </div>
            <LogViewer logs={logs} className="h-32" />
        </div>
    );
}`;

const BROKEN_MEMO_CODE = `function BrokenMemoization() {
    const { logs, addLog } = useLog();
    const [count, setCount] = useState(0);

    // BAD: Function recreated on every render
    const handleClick = () => {
        addLog("Child clicked", 'info');
    };

    return (
        <div className="space-y-4">
            <div className="p-4 bg-slate-50 rounded">Parent Count: {count}</div>
            <button
                onClick={() => setCount(c => c + 1)}
                className="px-3 py-1 bg-red-100 text-red-700 rounded"
            >
                Re-render Parent
            </button>

            <Child onClick={handleClick} label="Child (Re-renders)" />

            <LogViewer logs={logs} className="h-32" />
        </div>
    );
}`;

const CORRECT_MEMO_CODE = `function CorrectMemoization() {
    const { logs, addLog } = useLog();
    const [count, setCount] = useState(0);

    // GOOD: Function reference stable across renders
    const handleClick = useCallback(() => {
        addLog("Child clicked", 'info');
    }, [addLog]);

    return (
        <div className="space-y-4">
            <div className="p-4 bg-slate-50 rounded">Parent Count: {count}</div>
            <button
                onClick={() => setCount(c => c + 1)}
                className="px-3 py-1 bg-emerald-100 text-emerald-700 rounded"
            >
                Re-render Parent
            </button>

            <Child onClick={handleClick} label="Child (Memoized)" />

            <LogViewer logs={logs} className="h-32" />
        </div>
    );
}`;
