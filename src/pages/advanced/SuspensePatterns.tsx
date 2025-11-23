import { Suspense, useState, lazy, useTransition } from "react";
import { SplitScreen } from "../../components/SplitScreen";

export function SuspensePatternsModule() {
    return (
        <div className="space-y-8">
            <div>
                <h2 className="text-3xl font-bold text-slate-900">Suspense for Data Fetching</h2>
                <p className="text-slate-600 mt-2">
                    Declarative loading states and async data handling with <code>&lt;Suspense&gt;</code>.
                </p>
            </div>

            <div className="mt-12">
                <h3 className="text-2xl font-bold text-slate-900 mb-4">Basic Suspense</h3>
                <p className="text-slate-600 mb-6">
                    Using Suspense for code splitting (React.lazy) and simple loading states.
                </p>
                <BasicSuspenseDemo />
            </div>

            <div className="mt-12">
                <h3 className="text-2xl font-bold text-slate-900 mb-4">Data Fetching Integration</h3>
                <p className="text-slate-600 mb-6">
                    Fetching data with Suspense-compatible resources (Render-as-you-fetch).
                </p>
                <DataFetchingDemo />
            </div>

            <div className="mt-12">
                <h3 className="text-2xl font-bold text-slate-900 mb-4">Waterfall vs Parallel</h3>
                <p className="text-slate-600 mb-6">
                    Visualizing how nested Suspense boundaries affect loading sequences.
                </p>
                <WaterfallDemo />
            </div>
        </div>
    );
}

// --- Basic Suspense Demo ---

const LazyCard = lazy(() => {
    return new Promise<{ default: React.ComponentType }>(resolve => {
        setTimeout(() => {
            resolve({ 
                default: () => (
                    <div className="p-6 bg-blue-50 border border-blue-200 rounded-lg shadow-sm">
                        <h4 className="text-lg font-semibold text-blue-900 mb-2">Lazy Loaded Component</h4>
                        <p className="text-blue-700">
                            This component was loaded lazily! The bundle for this code was not downloaded until you clicked the button.
                        </p>
                    </div>
                )
            });
        }, 2000);
    });
});

function BasicSuspenseDemo() {
    const [show, setShow] = useState(false);

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <button
                    onClick={() => setShow(true)}
                    disabled={show}
                    className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    Load Lazy Component
                </button>
                <button
                    onClick={() => setShow(false)}
                    disabled={!show}
                    className="px-4 py-2 bg-slate-200 text-slate-700 rounded hover:bg-slate-300 disabled:opacity-50"
                >
                    Reset
                </button>
            </div>

            <div className="min-h-[150px] border-2 border-dashed border-slate-200 rounded-lg p-4 flex items-center justify-center">
                {show ? (
                    <Suspense fallback={
                        <div className="flex flex-col items-center gap-2 text-slate-400">
                            <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
                            <span>Loading component bundle...</span>
                        </div>
                    }>
                        <LazyCard />
                    </Suspense>
                ) : (
                    <span className="text-slate-400">Component not loaded yet</span>
                )}
            </div>
        </div>
    );
}

// --- Data Fetching Utility ---

// Simple cache implementation for Suspense
// In production, use a library like React Query, SWR, or Relay
const cache = new Map<string, { read: () => string }>();

function fetchData(url: string) {
    if (!cache.has(url)) {
        const promise = new Promise<string>(resolve => {
            setTimeout(() => {
                resolve(`Data from ${url} (Loaded at ${new Date().toLocaleTimeString()})`);
            }, 2000);
        });

        let status = "pending";
        let result: string;
        const suspender = promise.then(
            (r) => {
                status = "success";
                result = r;
            },
            (e) => {
                status = "error";
                result = e;
            }
        );

        cache.set(url, {
            read() {
                if (status === "pending") {
                    throw suspender;
                } else if (status === "error") {
                    throw result;
                } else if (status === "success") {
                    return result;
                }
                throw new Error("Unknown status");
            }
        });
    }
    return cache.get(url)!;
}

function DataComponent({ url }: { url: string }) {
    // This will SUSPEND if data is not ready
    const data = fetchData(url).read();
    return (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-lg">
            <h4 className="font-semibold text-emerald-900 mb-1">Data Loaded</h4>
            <p className="text-emerald-700">{data}</p>
        </div>
    );
}

import { ErrorBoundary } from "../../components/ErrorBoundary";

// ... (imports)

// ... (DataFetchingDemo component start)
function DataFetchingDemo() {
    const [query, setQuery] = useState("");
    const [resource, setResource] = useState<string | null>(null);
    const [isPending, startTransition] = useTransition();
    const [shouldError, setShouldError] = useState(false);

    const handleFetch = () => {
        setResource(`/api/data/${query || 'default'}${shouldError ? '?error=true' : ''}`);
    };

    const handleTransitionFetch = () => {
        startTransition(() => {
            setResource(`/api/data/${query || 'default'}${shouldError ? '?error=true' : ''}`);
        });
    };

    return (
        <div className="space-y-6">
            <div className="flex gap-2 flex-wrap items-center">
                <input 
                    value={query}
                    onChange={e => setQuery(e.target.value)}
                    placeholder="Enter ID (e.g. 123)"
                    className="border p-2 rounded"
                />
                <label className="flex items-center gap-2 text-sm text-slate-600 bg-slate-50 px-2 py-1 rounded border border-slate-200">
                    <input 
                        type="checkbox" 
                        checked={shouldError} 
                        onChange={e => setShouldError(e.target.checked)}
                    />
                    Simulate Error
                </label>
                <button
                    onClick={handleFetch}
                    className="px-4 py-2 bg-emerald-600 text-white rounded hover:bg-emerald-700"
                >
                    Fetch (Suspense)
                </button>
                <button
                    onClick={handleTransitionFetch}
                    disabled={isPending}
                    className="px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700 disabled:opacity-50"
                >
                    {isPending ? 'Fetching...' : 'Fetch (Transition)'}
                </button>
                <button
                    onClick={() => { cache.clear(); setResource(null); }}
                    className="px-4 py-2 bg-slate-200 text-slate-700 rounded hover:bg-slate-300"
                >
                    Clear Cache
                </button>
            </div>

            <div className="min-h-[100px] border-2 border-dashed border-slate-200 rounded-lg p-4">
                <ErrorBoundary>
                    {resource ? (
                        <Suspense fallback={
                            <div className="flex items-center gap-2 text-slate-400">
                                <div className="w-4 h-4 border-2 border-emerald-200 border-t-emerald-600 rounded-full animate-spin" />
                                <span>Fetching data for {resource}...</span>
                            </div>
                        }>
                            <div style={{ opacity: isPending ? 0.5 : 1, transition: 'opacity 0.2s' }}>
                                <DataComponent url={resource} />
                            </div>
                        </Suspense>
                    ) : (
                        <span className="text-slate-400">No data requested</span>
                    )}
                </ErrorBoundary>
            </div>
            
            <p className="text-sm text-slate-500">
                <strong>Fetch (Suspense):</strong> Shows fallback immediately.<br/>
                <strong>Fetch (Transition):</strong> Keeps old UI until new data is ready (no fallback).<br/>
                <strong>Error Boundary:</strong> Check "Simulate Error" to see how errors are caught.
            </p>
        </div>
    );
}

// --- Waterfall vs Parallel Demo ---

function SlowComponent({ name }: { name: string }) {
    const data = fetchData(`resource-${name}`).read();
    return (
        <div className="p-4 bg-purple-50 border border-purple-200 rounded-lg shadow-sm">
            <h4 className="font-bold text-purple-900">{name} Loaded</h4>
            <p className="text-xs text-purple-700">{data}</p>
        </div>
    );
}

function Waterfall() {
    return (
        <div className="space-y-4">
            <p className="text-sm text-slate-500">
                In this example, component B is nested inside component A's Suspense boundary.
                This creates a "waterfall" effect: B cannot start rendering (and thus fetching) until A has finished loading.
            </p>
            <Suspense fallback={<div className="p-4 bg-slate-100 animate-pulse">Loading A...</div>}>
                <SlowComponent name="A" />
                <Suspense fallback={<div className="p-4 bg-slate-100 animate-pulse">Loading B...</div>}>
                    <SlowComponent name="B" />
                </Suspense>
            </Suspense>
        </div>
    );
}

function Parallel() {
    return (
        <div className="space-y-4">
            <p className="text-sm text-slate-500">
                Both start fetching immediately.
            </p>
            <Suspense fallback={<div className="p-4 bg-slate-100 animate-pulse">Loading All...</div>}>
                <div className="grid grid-cols-2 gap-4">
                    <SlowComponent name="C" />
                    <SlowComponent name="D" />
                </div>
            </Suspense>
        </div>
    );
}

function WaterfallDemo() {
    return (
        <div className="space-y-4">
            <div className="flex gap-2 mb-4">
                <button 
                    onClick={() => cache.clear()} 
                    className="px-3 py-1 bg-slate-200 rounded hover:bg-slate-300 text-sm"
                >
                    Reset Cache
                </button>
            </div>
            <SplitScreen
                left={<Waterfall />}
                right={<Parallel />}
                leftTitle="Nested (Sequential)"
                rightTitle="Sibling (Parallel)"
                leftCode={WATERFALL_CODE}
                rightCode={PARALLEL_CODE}
            />
        </div>
    );
}

const WATERFALL_CODE = `function Waterfall() {
    return (
        <Suspense fallback="Loading A...">
            <SlowComponent name="A" />
            {/* B is blocked by A's suspension if nested or if A suspends the parent */}
            <Suspense fallback="Loading B...">
                <SlowComponent name="B" />
            </Suspense>
        </Suspense>
    );
}`;

const PARALLEL_CODE = `function Parallel() {
    return (
        <Suspense fallback="Loading All...">
            {/* Both trigger fetch immediately */}
            <SlowComponent name="C" />
            <SlowComponent name="D" />
        </Suspense>
    );
}`;
