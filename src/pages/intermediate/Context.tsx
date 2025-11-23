import { createContext, useContext, useState, memo } from "react";
import type { LogEntry } from "../../components/LogViewer";
import { SplitScreen } from "../../components/SplitScreen";
import { LogViewer } from "../../components/LogViewer";
import { useLog } from "../../hooks/useLog";

export function ContextModule() {
    return (
        <div className="space-y-8">
            <div>
                <h2 className="text-3xl font-bold text-slate-900">Context & Data Flow</h2>
                <p className="text-slate-600 mt-2">
                    Avoiding Prop Drilling and understanding Context performance.
                </p>
            </div>

            <SplitScreen
                left={<PropDrillingExample />}
                right={<ContextExample />}
                leftTitle="Prop Drilling (Tedious)"
                rightTitle="Context API (Clean)"
                leftCode={PROP_DRILLING_CODE}
                rightCode={CONTEXT_CODE}
            />

            <div className="mt-12">
                <h3 className="text-2xl font-bold text-slate-900 mb-4">Context Performance</h3>
                <p className="text-slate-600 mb-6">
                    Context updates trigger re-renders in ALL consumers. Use <code>memo</code> or split contexts to optimize.
                </p>
                <SplitScreen
                    left={<SlowContext />}
                    right={<OptimizedContext />}
                    leftTitle="Single Context (Re-renders All)"
                    rightTitle="Split Context (Optimized)"
                    leftCode={SLOW_CONTEXT_CODE}
                    rightCode={OPTIMIZED_CONTEXT_CODE}
                />
            </div>
        </div>
    );
}

// --- Prop Drilling ---

function PropDrillingExample() {
    const { logs, addLog } = useLog();
    const [theme, setTheme] = useState("light");

    return (
        <div className="space-y-4">
            <button
                onClick={() => {
                    setTheme(t => t === "light" ? "dark" : "light");
                    addLog(`Theme changed to ${theme === "light" ? "dark" : "light"}`, 'render');
                }}
                className="px-3 py-1 bg-slate-200 rounded"
            >
                Toggle Theme
            </button>
            <Layer1 theme={theme} />
            <LogViewer logs={logs} className="h-32" />
        </div>
    );
}

function Layer1({ theme }: { theme: string }) {
    return <div className="p-2 border border-slate-200 rounded ml-4">Layer 1 <Layer2 theme={theme} /></div>;
}

function Layer2({ theme }: { theme: string }) {
    return <div className="p-2 border border-slate-200 rounded ml-4">Layer 2 <Layer3 theme={theme} /></div>;
}

function Layer3({ theme }: { theme: string }) {
    return (
        <div className={`p-2 border rounded ml-4 transition-colors ${theme === 'dark' ? 'bg-slate-800 text-white' : 'bg-white text-black'}`}>
            Final Layer: {theme}
        </div>
    );
}

// --- Context ---

const ThemeContext = createContext("light");

function ContextExample() {
    const { logs, addLog } = useLog();
    const [theme, setTheme] = useState("light");

    return (
        <ThemeContext.Provider value={theme}>
            <div className="space-y-4">
                <button
                    onClick={() => {
                        setTheme(t => t === "light" ? "dark" : "light");
                        addLog(`Context Value changed`, 'render');
                    }}
                    className="px-3 py-1 bg-slate-200 rounded"
                >
                    Toggle Theme
                </button>
                <ContextLayer1 />
                <LogViewer logs={logs} className="h-32" />
            </div>
        </ThemeContext.Provider>
    );
}

function ContextLayer1() {
    return <div className="p-2 border border-slate-200 rounded ml-4">Layer 1 <ContextLayer2 /></div>;
}

function ContextLayer2() {
    return <div className="p-2 border border-slate-200 rounded ml-4">Layer 2 <ContextLayer3 /></div>;
}

function ContextLayer3() {
    const theme = useContext(ThemeContext);
    return (
        <div className={`p-2 border rounded ml-4 transition-colors ${theme === 'dark' ? 'bg-slate-800 text-white' : 'bg-white text-black'}`}>
            Consumer: {theme}
        </div>
    );
}

// --- Performance ---

const UserContext = createContext<{ name: string; updateName: (n: string) => void } | null>(null);

function SlowContext() {
    const { logs, addLog } = useLog();
    const [name, setName] = useState("Alice");

    // BAD: New object created on every render!
    const value = { name, updateName: setName };

    return (
        <UserContext.Provider value={value}>
            <div className="space-y-4">
                <div className="flex gap-2">
                    <input
                        value={name}
                        onChange={e => setName(e.target.value)}
                        className="border p-1 rounded"
                    />
                    <button onClick={() => addLog("Parent Rendered", 'render')} className="text-xs bg-slate-100 p-1">Force Render</button>
                </div>
                <SlowChild addLog={addLog} />
                <LogViewer logs={logs} className="h-32" />
            </div>
        </UserContext.Provider>
    );
}

const SlowChild = memo(({ addLog }: { addLog: (message: string, type?: LogEntry['type']) => void }) => {
    const ctx = useContext(UserContext);
    // Even if name didn't change, if parent re-renders and creates new object, I re-render!
    // (Wait, actually useContext triggers re-render if value changes. If parent creates new object, value changes.)

    addLog("Child Rendered (Context Consumer)", 'warn');
    return <div className="p-2 bg-orange-50 text-orange-800 rounded">I consume context: {ctx?.name}</div>;
});

// Optimized: Split Context

const NameContext = createContext<string>("Alice");
const DispatchContext = createContext<((n: string) => void) | null>(null);

function OptimizedContext() {
    const { logs, addLog } = useLog();
    const [name, setName] = useState("Alice");

    return (
        <NameContext.Provider value={name}>
            <DispatchContext.Provider value={setName}>
                <div className="space-y-4">
                    <div className="flex gap-2">
                        <input
                            value={name}
                            onChange={e => setName(e.target.value)}
                            className="border p-1 rounded"
                        />
                        <button onClick={() => addLog("Parent Rendered", 'render')} className="text-xs bg-slate-100 p-1">Force Render</button>
                    </div>
                    <OptimizedChild addLog={addLog} />
                    <LogViewer logs={logs} className="h-32" />
                </div>
            </DispatchContext.Provider>
        </NameContext.Provider>
    );
}

const OptimizedChild = memo(({ addLog }: { addLog: (message: string, type?: LogEntry['type']) => void }) => {
    const name = useContext(NameContext);
    // DispatchContext is not used here, so if only dispatch changes (unlikely for setState), we are safe.
    // But mainly, if we had a separate component that ONLY used Dispatch, it wouldn't re-render when Name changes.

    addLog("Child Rendered", 'info');
    return <div className="p-2 bg-emerald-50 text-emerald-800 rounded">I consume Name: {name}</div>;
});

const PROP_DRILLING_CODE = `function PropDrillingExample() {
    const { logs, addLog } = useLog();
    const [theme, setTheme] = useState("light");

    return (
        <div className="space-y-4">
            <button 
                onClick={() => {
                    setTheme(t => t === "light" ? "dark" : "light");
                    addLog(\`Theme changed to \${theme === "light" ? "dark" : "light"}\`, 'render');
                }}
                className="px-3 py-1 bg-slate-200 rounded"
            >
                Toggle Theme
            </button>
            <Layer1 theme={theme} />
            <LogViewer logs={logs} className="h-32" />
        </div>
    );
}

function Layer1({ theme }: { theme: string }) {
    return <div className="p-2 border border-slate-200 rounded ml-4">Layer 1 <Layer2 theme={theme} /></div>;
}

function Layer2({ theme }: { theme: string }) {
    return <div className="p-2 border border-slate-200 rounded ml-4">Layer 2 <Layer3 theme={theme} /></div>;
}

function Layer3({ theme }: { theme: string }) {
    return (
        <div className={\`p-2 border rounded ml-4 transition-colors \${theme === 'dark' ? 'bg-slate-800 text-white' : 'bg-white text-black'}\`}>
            Final Layer: {theme}
        </div>
    );
}`;

const CONTEXT_CODE = `const ThemeContext = createContext("light");

function ContextExample() {
    const { logs, addLog } = useLog();
    const [theme, setTheme] = useState("light");

    return (
        <ThemeContext.Provider value={theme}>
            <div className="space-y-4">
                <button 
                    onClick={() => {
                        setTheme(t => t === "light" ? "dark" : "light");
                        addLog(\`Context Value changed\`, 'render');
                    }}
                    className="px-3 py-1 bg-slate-200 rounded"
                >
                    Toggle Theme
                </button>
                <ContextLayer1 />
                <LogViewer logs={logs} className="h-32" />
            </div>
        </ThemeContext.Provider>
    );
}

function ContextLayer3() {
    const theme = useContext(ThemeContext);
    return (
        <div className={\`p-2 border rounded ml-4 transition-colors \${theme === 'dark' ? 'bg-slate-800 text-white' : 'bg-white text-black'}\`}>
            Consumer: {theme}
        </div>
    );
}`;

const SLOW_CONTEXT_CODE = `function SlowContext() {
    const { logs, addLog } = useLog();
    const [name, setName] = useState("Alice");

    // BAD: New object created on every render!
    const value = { name, updateName: setName };

    return (
        <UserContext.Provider value={value}>
            <div className="space-y-4">
                {/* ... inputs ... */}
                <SlowChild addLog={addLog} />
            </div>
        </UserContext.Provider>
    );
}

const SlowChild = memo(({ addLog }: { addLog: (message: string, type?: LogEntry['type']) => void }) => {
    const ctx = useContext(UserContext);
    // Even if name didn't change, if parent re-renders and creates new object, I re-render!
    
    addLog("Child Rendered (Context Consumer)", 'warn');
    return <div className="p-2 bg-orange-50 text-orange-800 rounded">I consume context: {ctx?.name}</div>;
});`;

const OPTIMIZED_CONTEXT_CODE = `const NameContext = createContext<string>("Alice");
const DispatchContext = createContext<((n: string) => void) | null>(null);

function OptimizedContext() {
    const { logs, addLog } = useLog();
    const [name, setName] = useState("Alice");

    return (
        <NameContext.Provider value={name}>
            <DispatchContext.Provider value={setName}>
                <div className="space-y-4">
                    {/* ... inputs ... */}
                    <OptimizedChild addLog={addLog} />
                </div>
            </DispatchContext.Provider>
        </NameContext.Provider>
    );
}

const OptimizedChild = memo(({ addLog }: { addLog: (message: string, type?: LogEntry['type']) => void }) => {
    const name = useContext(NameContext);
    // DispatchContext is not used here, so if only dispatch changes, we are safe.
    
    addLog("Child Rendered", 'info');
    return <div className="p-2 bg-emerald-50 text-emerald-800 rounded">I consume Name: {name}</div>;
});`;
