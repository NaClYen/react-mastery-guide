// This file intentionally uses impure functions (performance.now) in render
// to demonstrate the difference between blocking and concurrent rendering.
// This is for educational purposes only and should NOT be used in production code.

import { useState, useTransition, useDeferredValue, useEffect, memo, type ReactNode } from "react";
import { SplitScreen } from "../../components/SplitScreen";
import { LogViewer } from "../../components/LogViewer";
import { useLog } from "../../hooks/useLog";

export function ConcurrencyModule() {
    return (
        <div className="space-y-8">
            <div>
                <h2 className="text-3xl font-bold text-slate-900">React 18 Concurrency</h2>
                <p className="text-slate-600 mt-2">
                    Keep the UI responsive during expensive updates with <code>useTransition</code> and <code>useDeferredValue</code>.
                </p>
            </div>

            <SplitScreen
                left={<BlockingUpdate />}
                right={<TransitionUpdate />}
                leftTitle="Blocking Update (Freezes UI)"
                rightTitle="useTransition (Responsive)"
                leftCode={BLOCKING_UPDATE_CODE}
                rightCode={TRANSITION_UPDATE_CODE}
            />

            <div className="mt-12">
                <h3 className="text-2xl font-bold text-slate-900 mb-4">Deferred Values</h3>
                <p className="text-slate-600 mb-6">
                    Like debouncing, but integrated with React's rendering cycle. Useful for search inputs that filter large lists.
                </p>
                <SplitScreen
                    left={<BlockingSearch />}
                    right={<DeferredSearch />}
                    leftTitle="Immediate Render (Laggy Input)"
                    rightTitle="useDeferredValue (Smooth Input)"
                    leftCode={BLOCKING_SEARCH_CODE}
                    rightCode={DEFERRED_SEARCH_CODE}
                />
            </div>
        </div>
    );
}

// --- useTransition ---

function BlockingUpdate() {
    const { logs, addLog } = useLog();
    const [tab, setTab] = useState("about");

    const selectTab = (nextTab: string) => {
        setTab(nextTab);
        addLog(`Switched to ${nextTab}`, 'render');
    };

    return (
        <div className="space-y-4">
            <div className="flex gap-2">
                <TabButton isActive={tab === "about"} onClick={() => selectTab("about")}>About</TabButton>
                <TabButton isActive={tab === "posts"} onClick={() => selectTab("posts")}>Posts (Slow)</TabButton>
                <TabButton isActive={tab === "contact"} onClick={() => selectTab("contact")}>Contact</TabButton>
            </div>
            <div className="p-4 border rounded min-h-[100px]">
                {tab === "about" && <p>Welcome to my profile!</p>}
                {tab === "posts" && <SlowPosts />}
                {tab === "contact" && <p>Email me at example@example.com</p>}
            </div>
            <LogViewer logs={logs} className="h-32" />
        </div>
    );
}

function TransitionUpdate() {
    const { logs, addLog } = useLog();
    const [tab, setTab] = useState("about");
    const [isPending, startTransition] = useTransition();

    const selectTab = (nextTab: string) => {
        startTransition(() => {
            setTab(nextTab);
            addLog(`Start transition to ${nextTab}`, 'info');
        });
    };

    return (
        <div className="space-y-4">
            <div className="flex gap-2">
                <TabButton isActive={tab === "about"} onClick={() => selectTab("about")}>About</TabButton>
                <TabButton isActive={tab === "posts"} onClick={() => selectTab("posts")}>Posts (Slow)</TabButton>
                <TabButton isActive={tab === "contact"} onClick={() => selectTab("contact")}>Contact</TabButton>
            </div>
            <div className="p-4 border rounded min-h-[100px] relative">
                {isPending && <div className="absolute top-2 right-2 text-xs text-blue-500">Loading...</div>}
                <div className={isPending ? "opacity-50" : ""}>
                    {tab === "about" && <p>Welcome to my profile!</p>}
                    {tab === "posts" && <SlowPosts />}
                    {tab === "contact" && <p>Email me at example@example.com</p>}
                </div>
            </div>
            <LogViewer logs={logs} className="h-32" />
        </div>
    );
}

interface TabButtonProps {
    children: ReactNode;
    isActive: boolean;
    onClick: () => void;
}

function TabButton({ children, isActive, onClick }: TabButtonProps) {
    return (
        <button
            onClick={onClick}
            className={`px-3 py-1 rounded ${isActive ? 'bg-blue-600 text-white' : 'bg-slate-200 hover:bg-slate-300'}`}
        >
            {children}
        </button>
    );
}

function SlowPosts() {
    // Intentionally slow component for demo purposes
    // eslint-disable-next-line react-hooks/purity
    const startTime = performance.now();
    // eslint-disable-next-line react-hooks/purity
    while (performance.now() - startTime < 20) {
        // Artificially slow down render for 20ms per item? No, total.
        // Let's make it block for 50ms total to be noticeable
    }

    // Actually, to freeze the UI we need a LOT of items or a heavier loop
    const items = [];
    for (let i = 0; i < 500; i++) {
        items.push(<SlowItem key={i} index={i} />);
    }

    return <ul className="h-40 overflow-y-auto">{items}</ul>;
}

function SlowItem({ index }: { index: number }) {
    // Intentionally slow render for demo purposes
    // eslint-disable-next-line react-hooks/purity
    const startTime = performance.now();
    // eslint-disable-next-line react-hooks/purity
    while (performance.now() - startTime < 0.5) {
        // Block for 0.5ms per item * 500 items = 250ms block
    }
    return <li className="text-sm">Post #{index + 1}</li>;
}

// --- useDeferredValue ---

function BlockingSearch() {
    const { logs, addLog } = useLog();
    const [query, setQuery] = useState("");

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setQuery(e.target.value);
        addLog(`Input changed: ${e.target.value}`, 'render');
    };

    return (
        <div className="space-y-4">
            <input
                value={query}
                onChange={handleChange}
                placeholder="Type quickly..."
                className="w-full p-2 border rounded"
            />
            <SlowList query={query} />
            <LogViewer logs={logs} className="h-32" />
        </div>
    );
}

function DeferredSearch() {
    const { logs, addLog } = useLog();
    const [query, setQuery] = useState("");
    const deferredQuery = useDeferredValue(query);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setQuery(e.target.value);
        addLog(`Input changed: ${e.target.value}`, 'info');
    };

    useEffect(() => {
        if (query !== deferredQuery) {
            addLog(`Deferred value updated: ${deferredQuery}`, 'render');
        }
    }, [deferredQuery, query, addLog]);

    return (
        <div className="space-y-4">
            <input
                value={query}
                onChange={handleChange}
                placeholder="Type quickly..."
                className="w-full p-2 border rounded"
            />
            <div className={query !== deferredQuery ? "opacity-50" : ""}>
                <SlowList query={deferredQuery} />
            </div>
            <LogViewer logs={logs} className="h-32" />
        </div>
    );
}

const SlowList = memo(({ query }: { query: string }) => {
    const items = [];
    for (let i = 0; i < 2000; i++) {
        if (query && !`Item #${i}`.toLowerCase().includes(query.toLowerCase())) {
            continue;
        }
        items.push(<SlowItem key={i} index={i} />);
    }
    return (
        <div className="h-40 overflow-y-auto border rounded p-2">
            {items.length === 0 ? "No matches" : items}
        </div>
    );
});

const BLOCKING_UPDATE_CODE = `function BlockingUpdate() {
    const { logs, addLog } = useLog();
    const [tab, setTab] = useState("about");

    const selectTab = (nextTab: string) => {
        setTab(nextTab);
        addLog(\`Switched to \${nextTab}\`, 'render');
    };

    return (
        <div className="space-y-4">
            <div className="flex gap-2">
                <TabButton isActive={tab === "about"} onClick={() => selectTab("about")}>About</TabButton>
                <TabButton isActive={tab === "posts"} onClick={() => selectTab("posts")}>Posts (Slow)</TabButton>
                <TabButton isActive={tab === "contact"} onClick={() => selectTab("contact")}>Contact</TabButton>
            </div>
            <div className="p-4 border rounded min-h-[100px]">
                {tab === "about" && <p>Welcome to my profile!</p>}
                {tab === "posts" && <SlowPosts />}
                {tab === "contact" && <p>Email me at example@example.com</p>}
            </div>
            <LogViewer logs={logs} className="h-32" />
        </div>
    );
}`;

const TRANSITION_UPDATE_CODE = `function TransitionUpdate() {
    const { logs, addLog } = useLog();
    const [tab, setTab] = useState("about");
    const [isPending, startTransition] = useTransition();

    const selectTab = (nextTab: string) => {
        startTransition(() => {
            setTab(nextTab);
            addLog(\`Start transition to \${nextTab}\`, 'info');
        });
    };

    return (
        <div className="space-y-4">
            <div className="flex gap-2">
                <TabButton isActive={tab === "about"} onClick={() => selectTab("about")}>About</TabButton>
                <TabButton isActive={tab === "posts"} onClick={() => selectTab("posts")}>Posts (Slow)</TabButton>
                <TabButton isActive={tab === "contact"} onClick={() => selectTab("contact")}>Contact</TabButton>
            </div>
            <div className="p-4 border rounded min-h-[100px] relative">
                {isPending && <div className="absolute top-2 right-2 text-xs text-blue-500">Loading...</div>}
                <div className={isPending ? "opacity-50" : ""}>
                    {tab === "about" && <p>Welcome to my profile!</p>}
                    {tab === "posts" && <SlowPosts />}
                    {tab === "contact" && <p>Email me at example@example.com</p>}
                </div>
            </div>
            <LogViewer logs={logs} className="h-32" />
        </div>
    );
}`;

const BLOCKING_SEARCH_CODE = `function BlockingSearch() {
    const { logs, addLog } = useLog();
    const [query, setQuery] = useState("");

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setQuery(e.target.value);
        addLog(\`Input changed: \${e.target.value}\`, 'render');
    };

    return (
        <div className="space-y-4">
            <input
                value={query}
                onChange={handleChange}
                placeholder="Type quickly..."
                className="w-full p-2 border rounded"
            />
            <SlowList query={query} />
            <LogViewer logs={logs} className="h-32" />
        </div>
    );
}`;

const DEFERRED_SEARCH_CODE = `function DeferredSearch() {
    const { logs, addLog } = useLog();
    const [query, setQuery] = useState("");
    const deferredQuery = useDeferredValue(query);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setQuery(e.target.value);
        addLog(\`Input changed: \${e.target.value}\`, 'info');
    };

    useEffect(() => {
        if (query !== deferredQuery) {
            addLog(\`Deferred value updated: \${deferredQuery}\`, 'render');
        }
    }, [deferredQuery, query, addLog]);

    return (
        <div className="space-y-4">
            <input
                value={query}
                onChange={handleChange}
                placeholder="Type quickly..."
                className="w-full p-2 border rounded"
            />
            <div className={query !== deferredQuery ? "opacity-50" : ""}>
                <SlowList query={deferredQuery} />
            </div>
            <LogViewer logs={logs} className="h-32" />
        </div>
    );
}`;
