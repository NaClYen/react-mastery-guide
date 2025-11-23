import { useRef, useState, useEffect, useImperativeHandle, forwardRef, useId } from "react";
import { SplitScreen } from "../../components/SplitScreen";
import { LogViewer } from "../../components/LogViewer";
import { useLog } from "../../hooks/useLog";

export function RefsModule() {
    return (
        <div className="space-y-8">
            <div>
                <h2 className="text-3xl font-bold text-slate-900">Refs & Imperative Code</h2>
                <p className="text-slate-600 mt-2">
                    Using <code>useRef</code> for mutable values that don't trigger renders, and accessing the DOM.
                </p>
            </div>

            <SplitScreen
                left={<StateTimer />}
                right={<RefTimer />}
                leftTitle="Timer with State (Re-renders)"
                rightTitle="Timer with Ref (No Re-renders)"
                leftCode={STATE_TIMER_CODE}
                rightCode={REF_TIMER_CODE}
            />

            <div className="mt-12">
                <h3 className="text-2xl font-bold text-slate-900 mb-4">DOM Access & Imperative Handles</h3>
                <p className="text-slate-600 mb-6">
                    Sometimes you need to control a child component imperatively (e.g., focus, scroll, media playback).
                </p>
                <SplitScreen
                    left={<BadDomAccess />}
                    right={<ImperativeHandleExample />}
                    leftTitle="Direct DOM Manipulation (Risky)"
                    rightTitle="useImperativeHandle (Controlled)"
                    leftCode={BAD_DOM_CODE}
                    rightCode={IMPERATIVE_HANDLE_CODE}
                />
            </div>

            <div className="mt-12">
                <h3 className="text-2xl font-bold text-slate-900 mb-4">Unique IDs</h3>
                <p className="text-slate-600 mb-6">
                    Generating unique IDs for accessibility attributes using <code>useId</code>.
                </p>
                <div className="bg-white p-6 rounded-xl border border-slate-200">
                    <UseIdExample />
                </div>
            </div>
        </div>
    );
}

// --- Ref vs State for Mutable Values ---

function StateTimer() {
    const { logs, addLog } = useLog();
    const [count, setCount] = useState(0);
    const [running, setRunning] = useState(false);

    // We need a ref for the interval ID anyway because it's not "state" for rendering
    // But here we demonstrate using state for the "value" we are tracking

    useEffect(() => {
        let interval: number | undefined;
        if (running) {
            interval = setInterval(() => {
                // This triggers a re-render EVERY tick
                setCount(c => {
                    addLog(`Render! Count: ${c + 1}`, 'render');
                    return c + 1;
                });
            }, 1000);
        }
        return () => clearInterval(interval);
    }, [running, addLog]);

    return (
        <div className="space-y-4">
            <div className="text-4xl font-bold text-red-800">{count}</div>
            <button
                onClick={() => setRunning(!running)}
                className="px-3 py-1 bg-red-100 text-red-700 rounded"
            >
                {running ? "Stop" : "Start"}
            </button>
            <LogViewer logs={logs} className="h-32" />
        </div>
    );
}

function RefTimer() {
    const { logs, addLog } = useLog();
    const countRef = useRef(0);
    const [running, setRunning] = useState(false);
    // We use a force update to show the final value when stopping, 
    // but during the timer, we don't want re-renders.
    const [, forceRender] = useState(0);

    useEffect(() => {
        let interval: number | undefined;
        if (running) {
            interval = setInterval(() => {
                // Mutating ref doesn't trigger render
                countRef.current += 1;
                addLog(`Tick! Ref is: ${countRef.current} (No Render)`, 'info');
            }, 1000);
        }
        return () => clearInterval(interval);
    }, [running, addLog]);

    return (
        <div className="space-y-4">
            <div className="text-4xl font-bold text-emerald-800">
                {/* eslint-disable-next-line */}
                {running ? "Running..." : countRef.current}
            </div>
            <div className="flex gap-2">
                <button
                    onClick={() => {
                        setRunning(!running);
                        if (running) forceRender(n => n + 1); // Update UI when stopping
                    }}
                    className="px-3 py-1 bg-emerald-100 text-emerald-700 rounded"
                >
                    {running ? "Stop" : "Start"}
                </button>
                <button
                    onClick={() => alert(`Current Ref Value: ${countRef.current}`)}
                    className="px-3 py-1 bg-slate-100 text-slate-700 rounded"
                >
                    Check Value
                </button>
            </div>
            <LogViewer logs={logs} className="h-32" />
        </div>
    );
}

// --- DOM Access & Imperative Handle ---

function BadDomAccess() {
    const { logs, addLog } = useLog();

    const focusInput = () => {
        // BAD: Querying DOM directly bypasses React's lifecycle and encapsulation
        const input = document.getElementById('my-input') as HTMLInputElement;
        if (input) {
            input.focus();
            input.style.backgroundColor = '#fef2f2';
            addLog("Accessed DOM directly via getElementById", 'warn');
        }
    };

    return (
        <div className="space-y-4">
            <input id="my-input" className="border p-2 rounded w-full" placeholder="Target Input" />
            <button onClick={focusInput} className="px-3 py-1 bg-red-100 text-red-700 rounded">
                Focus & Style (Direct DOM)
            </button>
            <LogViewer logs={logs} className="h-32" />
        </div>
    );
}

// Child exposes specific methods via ref
type CustomInputHandle = {
    focus: () => void;
    shake: () => void;
};

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
const CustomInput = forwardRef<CustomInputHandle, {}>((_, ref) => {
    const inputRef = useRef<HTMLInputElement>(null);
    const [shaking, setShaking] = useState(false);

    useImperativeHandle(ref, () => ({
        focus: () => {
            inputRef.current?.focus();
        },
        shake: () => {
            setShaking(true);
            setTimeout(() => setShaking(false), 500);
        }
    }));

    return (
        <input
            ref={inputRef}
            className={`border p-2 rounded w-full transition-transform ${shaking ? 'translate-x-2 border-red-500' : ''}`}
            placeholder="Custom Input"
        />
    );
});

function ImperativeHandleExample() {
    const { logs, addLog } = useLog();
    const inputRef = useRef<CustomInputHandle>(null);

    return (
        <div className="space-y-4">
            <CustomInput ref={inputRef} />
            <div className="flex gap-2">
                <button
                    onClick={() => {
                        inputRef.current?.focus();
                        addLog("Called child.focus()", 'info');
                    }}
                    className="px-3 py-1 bg-blue-100 text-blue-700 rounded"
                >
                    Focus
                </button>
                <button
                    onClick={() => {
                        inputRef.current?.shake();
                        addLog("Called child.shake()", 'render');
                    }}
                    className="px-3 py-1 bg-orange-100 text-orange-700 rounded"
                >
                    Shake
                </button>
            </div>
            <LogViewer logs={logs} className="h-32" />
        </div>
    );
}

// --- useId ---

function UseIdExample() {
    const id = useId();
    return (
        <div className="flex flex-col space-y-2">
            <label htmlFor={id + "-email"} className="text-sm font-medium text-slate-700">Email (Linked via useId)</label>
            <input id={id + "-email"} type="email" className="border p-2 rounded max-w-xs" placeholder="user@example.com" />
            <p className="text-xs text-slate-500">Generated ID: {id}-email</p>
        </div>
    );
}

const STATE_TIMER_CODE = `function StateTimer() {
    const { logs, addLog } = useLog();
    const [count, setCount] = useState(0);
    const [running, setRunning] = useState(false);

    useEffect(() => {
        let interval: number | undefined;
        if (running) {
            interval = setInterval(() => {
                // This triggers a re-render EVERY tick
                setCount(c => {
                    addLog(\`Render! Count: \${c + 1}\`, 'render');
                    return c + 1;
                });
            }, 1000);
        }
        return () => clearInterval(interval);
    }, [running, addLog]);

    return (
        <div className="space-y-4">
            <div className="text-4xl font-bold text-red-800">{count}</div>
            <button
                onClick={() => setRunning(!running)}
                className="px-3 py-1 bg-red-100 text-red-700 rounded"
            >
                {running ? "Stop" : "Start"}
            </button>
            <LogViewer logs={logs} className="h-32" />
        </div>
    );
}`;

const REF_TIMER_CODE = `function RefTimer() {
    const { logs, addLog } = useLog();
    const countRef = useRef(0);
    const [running, setRunning] = useState(false);
    // We use a force update to show the final value when stopping, 
    // but during the timer, we don't want re-renders.
    const [, forceRender] = useState(0);

    useEffect(() => {
        let interval: number | undefined;
        if (running) {
            interval = setInterval(() => {
                // Mutating ref doesn't trigger render
                countRef.current += 1;
                addLog(\`Tick! Ref is: \${countRef.current} (No Render)\`, 'info');
            }, 1000);
        }
        return () => clearInterval(interval);
    }, [running, addLog]);

    return (
        <div className="space-y-4">
            <div className="text-4xl font-bold text-emerald-800">
                {running ? "Running..." : countRef.current}
            </div>
            <div className="flex gap-2">
                <button
                    onClick={() => {
                        setRunning(!running);
                        if (running) forceRender(n => n + 1); // Update UI when stopping
                    }}
                    className="px-3 py-1 bg-emerald-100 text-emerald-700 rounded"
                >
                    {running ? "Stop" : "Start"}
                </button>
                <button
                    onClick={() => alert(\`Current Ref Value: \${countRef.current}\`)}
                    className="px-3 py-1 bg-slate-100 text-slate-700 rounded"
                >
                    Check Value
                </button>
            </div>
            <LogViewer logs={logs} className="h-32" />
        </div>
    );
}`;

const BAD_DOM_CODE = `function BadDomAccess() {
    const { logs, addLog } = useLog();

    const focusInput = () => {
        // BAD: Querying DOM directly bypasses React's lifecycle and encapsulation
        const input = document.getElementById('my-input') as HTMLInputElement;
        if (input) {
            input.focus();
            input.style.backgroundColor = '#fef2f2';
            addLog("Accessed DOM directly via getElementById", 'warn');
        }
    };

    return (
        <div className="space-y-4">
            <input id="my-input" className="border p-2 rounded w-full" placeholder="Target Input" />
            <button onClick={focusInput} className="px-3 py-1 bg-red-100 text-red-700 rounded">
                Focus & Style (Direct DOM)
            </button>
            <LogViewer logs={logs} className="h-32" />
        </div>
    );
}`;

const IMPERATIVE_HANDLE_CODE = `// Child exposes specific methods via ref
type CustomInputHandle = {
    focus: () => void;
    shake: () => void;
};

const CustomInput = forwardRef<CustomInputHandle, {}>((_, ref) => {
    const inputRef = useRef<HTMLInputElement>(null);
    const [shaking, setShaking] = useState(false);

    useImperativeHandle(ref, () => ({
        focus: () => {
            inputRef.current?.focus();
        },
        shake: () => {
            setShaking(true);
            setTimeout(() => setShaking(false), 500);
        }
    }));

    return (
        <input
            ref={inputRef}
            className={\`border p-2 rounded w-full transition-transform \${shaking ? 'translate-x-2 border-red-500' : ''}\`}
            placeholder="Custom Input"
        />
    );
});

function ImperativeHandleExample() {
    const { logs, addLog } = useLog();
    const inputRef = useRef<CustomInputHandle>(null);

    return (
        <div className="space-y-4">
            <CustomInput ref={inputRef} />
            <div className="flex gap-2">
                <button
                    onClick={() => {
                        inputRef.current?.focus();
                        addLog("Called child.focus()", 'info');
                    }}
                    className="px-3 py-1 bg-blue-100 text-blue-700 rounded"
                >
                    Focus
                </button>
                <button
                    onClick={() => {
                        inputRef.current?.shake();
                        addLog("Called child.shake()", 'render');
                    }}
                    className="px-3 py-1 bg-orange-100 text-orange-700 rounded"
                >
                    Shake
                </button>
            </div>
            <LogViewer logs={logs} className="h-32" />
        </div>
    );
}`;
