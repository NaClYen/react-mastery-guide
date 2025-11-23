import { useSyncExternalStore, useDebugValue, useState, useEffect } from "react";
import { SplitScreen } from "../../components/SplitScreen";

export function ExternalStoreModule() {
    return (
        <div className="space-y-8">
            <div>
                <h2 className="text-3xl font-bold text-slate-900">External Store Integration</h2>
                <p className="text-slate-600 mt-2">
                    Understanding how to safely subscribe to external data sources using <code>useSyncExternalStore</code>.
                </p>
            </div>

            <div className="mt-12">
                <h3 className="text-2xl font-bold text-slate-900 mb-4">Browser APIs</h3>
                <p className="text-slate-600 mb-6">
                    Subscribing to browser APIs like <code>navigator.onLine</code>, <code>window.matchMedia</code>, and <code>history</code>.
                </p>
                <BrowserAPIDemo />
            </div>

            <div className="mt-12">
                <h3 className="text-2xl font-bold text-slate-900 mb-4">Custom External Stores</h3>
                <p className="text-slate-600 mb-6">
                    Integrating with custom stores (Pub/Sub, LocalStorage) outside of React's state system.
                </p>
                <CustomStoreDemo />
            </div>

            <div className="mt-12">
                <h3 className="text-2xl font-bold text-slate-900 mb-4">Tearing: useEffect vs useSyncExternalStore</h3>
                <p className="text-slate-600 mb-6">
                    Why <code>useEffect</code> is not safe for concurrent rendering when reading from external mutable sources.
                </p>
                <TearingDemo />
            </div>
        </div>
    );
}

// --- Browser API Hooks & Components ---

function useOnlineStatus() {
    const isOnline = useSyncExternalStore(
        (callback: () => void) => {
            window.addEventListener('online', callback);
            window.addEventListener('offline', callback);
            return () => {
                window.removeEventListener('online', callback);
                window.removeEventListener('offline', callback);
            };
        },
        () => navigator.onLine
    );
    useDebugValue(isOnline ? 'Online' : 'Offline');
    return isOnline;
}

function useMediaQuery(query: string) {
    const matches = useSyncExternalStore(
        (callback: () => void) => {
            const mediaQuery = window.matchMedia(query);
            mediaQuery.addEventListener('change', callback);
            return () => mediaQuery.removeEventListener('change', callback);
        },
        () => window.matchMedia(query).matches
    );
    useDebugValue(matches);
    return matches;
}

function BrowserAPIDemo() {
    const isOnline = useOnlineStatus();
    const isDark = useMediaQuery('(prefers-color-scheme: dark)');
    const isWide = useMediaQuery('(min-width: 768px)');

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-6 bg-white rounded-lg shadow-sm border border-slate-200">
                <h4 className="font-semibold mb-4 text-slate-900">Network Status</h4>
                <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium ${
                    isOnline ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
                }`}>
                    <span className={`w-2 h-2 rounded-full ${isOnline ? 'bg-emerald-500' : 'bg-red-500'}`} />
                    {isOnline ? 'Online' : 'Offline'}
                </div>
                <p className="mt-2 text-sm text-slate-500">
                    Try toggling "Offline" in DevTools Network tab.
                </p>
            </div>

            <div className="p-6 bg-white rounded-lg shadow-sm border border-slate-200">
                <h4 className="font-semibold mb-4 text-slate-900">Media Queries</h4>
                <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                        <span className="text-slate-600">Dark Mode:</span>
                        <span className="font-mono font-medium text-slate-900">{String(isDark)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                        <span className="text-slate-600">Wide Screen:</span>
                        <span className="font-mono font-medium text-slate-900">{String(isWide)}</span>
                    </div>
                </div>
                <p className="mt-2 text-sm text-slate-500">
                    Resize window or change system theme to see updates.
                </p>
            </div>
        </div>
    );
}

// --- Custom Store Implementation ---

type Listener = () => void;

function createStore<T>(initialState: T) {
    let state = initialState;
    const listeners = new Set<Listener>();

    return {
        subscribe(listener: Listener) {
            listeners.add(listener);
            return () => { listeners.delete(listener); };
        },
        getSnapshot() {
            return state;
        },
        setState(newState: T) {
            state = newState;
            listeners.forEach(l => l());
        }
    };
}

const counterStore = createStore(0);

function useLocalStorage(key: string, initialValue: string) {
    const getSnapshot = () => localStorage.getItem(key) || initialValue;
    
    const subscribe = (callback: () => void) => {
        window.addEventListener('storage', callback);
        window.addEventListener('local-storage', callback);
        return () => {
            window.removeEventListener('storage', callback);
            window.removeEventListener('local-storage', callback);
        };
    };

    const value = useSyncExternalStore(subscribe, getSnapshot);
    
    const setValue = (newValue: string) => {
        localStorage.setItem(key, newValue);
        window.dispatchEvent(new Event('local-storage'));
    };

    return [value, setValue] as const;
}

function CustomStoreDemo() {
    const count = useSyncExternalStore(counterStore.subscribe, counterStore.getSnapshot);
    const [storedName, setStoredName] = useLocalStorage('demo-name', 'Guest');

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-6 bg-white rounded-lg shadow-sm border border-slate-200">
                <h4 className="font-semibold mb-4 text-slate-900">Pub/Sub Store (Global)</h4>
                <div className="space-y-4">
                    <div className="text-3xl font-bold text-blue-600">{count}</div>
                    <div className="flex gap-2">
                        <button 
                            onClick={() => counterStore.setState(count + 1)}
                            className="px-3 py-1 bg-blue-100 text-blue-700 rounded hover:bg-blue-200"
                        >
                            Increment
                        </button>
                        <button 
                            onClick={() => counterStore.setState(0)}
                            className="px-3 py-1 bg-slate-100 text-slate-700 rounded hover:bg-slate-200"
                        >
                            Reset
                        </button>
                    </div>
                    <p className="text-xs text-slate-500">
                        This state is held outside React in a vanilla JS closure.
                    </p>
                </div>
            </div>

            <div className="p-6 bg-white rounded-lg shadow-sm border border-slate-200">
                <h4 className="font-semibold mb-4 text-slate-900">LocalStorage Store</h4>
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm text-slate-600 mb-1">Name (persists across reloads)</label>
                        <input 
                            value={storedName}
                            onChange={(e) => setStoredName(e.target.value)}
                            className="w-full p-2 border rounded"
                        />
                    </div>
                    <p className="text-xs text-slate-500">
                        Open this page in another tab to see it sync instantly!
                    </p>
                </div>
            </div>
        </div>
    );
}

// --- Tearing Demo ---

// A store that updates very frequently
const fastStore = createStore(0);

// Toggle for the fast updates to avoid performance issues when not viewing
let intervalId: number | null = null;
function toggleFastUpdates(enable: boolean) {
    if (enable && !intervalId) {
        intervalId = window.setInterval(() => {
            fastStore.setState(fastStore.getSnapshot() + 1);
        }, 50);
    } else if (!enable && intervalId) {
        window.clearInterval(intervalId);
        intervalId = null;
    }
}

function HeavyComponent({ value }: { value: number }) {
    let result = 0;
    // Heavy calculation to simulate slow render
    for (let i = 0; i < 500000; i++) {
        result += Math.sin(i);
    }
    return <div className="text-4xl font-bold" title={result.toFixed(2)}>{value}</div>;
}

function BadTearing() {
    const [value, setValue] = useState(fastStore.getSnapshot());
    
    useEffect(() => {
        return fastStore.subscribe(() => {
            setValue(fastStore.getSnapshot());
        });
    }, []);

    return (
        <div className="space-y-4">
            <HeavyComponent value={value} />
            <div className="text-red-600 text-sm">
                Updates via useEffect + useState.<br/>
                May cause "tearing" (visual inconsistency) during concurrent rendering.
            </div>
        </div>
    );
}

function GoodTearing() {
    const value = useSyncExternalStore(fastStore.subscribe, fastStore.getSnapshot);

    return (
        <div className="space-y-4">
            <HeavyComponent value={value} />
            <div className="text-emerald-600 text-sm">
                Updates via useSyncExternalStore.<br/>
                React pauses rendering if the store changes, ensuring consistency.
            </div>
        </div>
    );
}

function TearingDemo() {
    const [isRunning, setIsRunning] = useState(false);

    useEffect(() => {
        toggleFastUpdates(isRunning);
        return () => toggleFastUpdates(false);
    }, [isRunning]);

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                <button
                    onClick={() => setIsRunning(!isRunning)}
                    className={`px-4 py-2 rounded font-medium ${
                        isRunning 
                            ? 'bg-red-100 text-red-700 hover:bg-red-200' 
                            : 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'
                    }`}
                >
                    {isRunning ? 'Stop Fast Updates' : 'Start Fast Updates'}
                </button>
                <p className="text-sm text-yellow-800">
                    <strong>Warning:</strong> Starting this will simulate high-frequency updates and heavy rendering.
                </p>
            </div>

            <SplitScreen
                left={<BadTearing />}
                right={<GoodTearing />}
                leftTitle="useEffect (Risky)"
                rightTitle="useSyncExternalStore (Safe)"
                leftCode={BAD_TEARING_CODE}
                rightCode={GOOD_TEARING_CODE}
            />
        </div>
    );
}

const BAD_TEARING_CODE = `function BadTearing() {
    const [value, setValue] = useState(store.get());
    
    useEffect(() => {
        // ❌ Subscribing in useEffect is too late!
        // The store might change *while* React is rendering.
        return store.subscribe(() => {
            setValue(store.get());
        });
    }, []);

    return <HeavyComponent value={value} />;
}`;

const GOOD_TEARING_CODE = `function GoodTearing() {
    // ✅ React subscribes immediately and detects changes during render.
    // If the store changes while rendering, React restarts the render.
    const value = useSyncExternalStore(
        store.subscribe, 
        store.getSnapshot
    );

    return <HeavyComponent value={value} />;
}`;
