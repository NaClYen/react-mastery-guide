import { useState, useReducer } from "react";
import { SplitScreen } from "../../components/SplitScreen";
import { LogViewer } from "../../components/LogViewer";
import { useLog } from "../../hooks/useLog";

export function StateModule() {
    return (
        <div className="space-y-8">
            <div>
                <h2 className="text-3xl font-bold text-slate-900">State Management</h2>
                <p className="text-slate-600 mt-2">
                    Understanding why we need <code>useState</code> instead of normal variables.
                </p>
            </div>

            <SplitScreen
                left={<BadState />}
                right={<GoodState />}
                leftTitle="Mutation (Won't Work)"
                rightTitle="useState (Correct)"
                leftCode={BAD_STATE_CODE}
                rightCode={GOOD_STATE_CODE}
            />

            <div className="mt-12">
                <h3 className="text-2xl font-bold text-slate-900 mb-4">Object State Updates</h3>
                <p className="text-slate-600 mb-6">
                    React state updates must be immutable. Mutating an object directly won't trigger a re-render.
                </p>
                <SplitScreen
                    left={<BadObjectState />}
                    right={<GoodObjectState />}
                    leftTitle="Mutating Object"
                    rightTitle="Immutable Update"
                    leftCode={BAD_OBJECT_CODE}
                    rightCode={GOOD_OBJECT_CODE}
                />
            </div>

            <div className="mt-12">
                <h3 className="text-2xl font-bold text-slate-900 mb-4">Complex State: useState vs useReducer</h3>
                <p className="text-slate-600 mb-6">
                    When state logic gets complex (multiple sub-values, dependencies between them), <code>useReducer</code> is often cleaner and safer than multiple <code>useState</code> calls.
                </p>
                <SplitScreen
                    left={<ComplexUseState />}
                    right={<ComplexUseReducer />}
                    leftTitle="Multiple useStates (Messy)"
                    rightTitle="useReducer (Structured)"
                    leftCode={COMPLEX_STATE_CODE}
                    rightCode={COMPLEX_REDUCER_CODE}
                />
            </div>
        </div>
    );
}

function BadState() {
    const { logs, addLog } = useLog();
    let count = 0;

    const handleClick = () => {
        count++;
        addLog(`Count variable is now: ${count} (No Render)`, 'warn');
        console.log("Count:", count);
    };

    return (
        <div className="space-y-4">
            <div className="text-4xl font-bold text-slate-800">{count}</div>
            <button
                onClick={handleClick}
                className="px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 font-medium"
            >
                Increment Variable
            </button>
            <LogViewer logs={logs} />
        </div>
    );
}

function GoodState() {
    const { logs, addLog } = useLog();
    const [count, setCount] = useState(0);

    const handleClick = () => {
        setCount(c => {
            const newCount = c + 1;
            addLog(`State updated to: ${newCount} (Trigger Render)`, 'render');
            return newCount;
        });
    };

    return (
        <div className="space-y-4">
            <div className="text-4xl font-bold text-emerald-800">{count}</div>
            <button
                onClick={handleClick}
                className="px-4 py-2 bg-emerald-100 text-emerald-700 rounded-lg hover:bg-emerald-200 font-medium"
            >
                Increment State
            </button>
            <LogViewer logs={logs} />
        </div>
    );
}

function BadObjectState() {
    const { logs, addLog } = useLog();
    const [user, setUser] = useState({ name: "John", age: 25 });

    const handleBirthday = () => {
        // BAD: Mutating state directly
        // eslint-disable-next-line
        user.age += 1;
        addLog(`Mutated user.age to ${user.age} (No Re-render)`, 'warn');
        // Even calling setUser(user) won't work because the reference hasn't changed!
        setUser(user);
    };

    return (
        <div className="space-y-4">
            <div className="p-4 bg-slate-50 rounded-lg">
                <pre className="text-sm">{JSON.stringify(user, null, 2)}</pre>
            </div>
            <button
                onClick={handleBirthday}
                className="px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 font-medium"
            >
                Mutate Object
            </button>
            <LogViewer logs={logs} />
        </div>
    );
}

function GoodObjectState() {
    const { logs, addLog } = useLog();
    const [user, setUser] = useState({ name: "John", age: 25 });

    const handleBirthday = () => {
        // GOOD: Creating a new object
        setUser(prev => {
            const next = { ...prev, age: prev.age + 1 };
            addLog(`Created new object with age ${next.age}`, 'render');
            return next;
        });
    };

    return (
        <div className="space-y-4">
            <div className="p-4 bg-slate-50 rounded-lg">
                <pre className="text-sm">{JSON.stringify(user, null, 2)}</pre>
            </div>
            <button
                onClick={handleBirthday}
                className="px-4 py-2 bg-emerald-100 text-emerald-700 rounded-lg hover:bg-emerald-200 font-medium"
            >
                Update Immutably
            </button>
            <LogViewer logs={logs} />
        </div>
    );
}

// --- Complex State Examples ---

function ComplexUseState() {
    const { logs, addLog } = useLog();
    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async () => {
        setIsLoading(true);
        setError("");
        addLog("Starting submit...", 'info');

        // Simulate API
        setTimeout(() => {
            if (!username) {
                setIsLoading(false);
                setError("Username required");
                addLog("Error: Username required", 'warn');
                return;
            }
            setIsLoading(false);
            addLog("Submit success!", 'render');
        }, 1000);
    };

    return (
        <div className="space-y-3">
            <input
                className="w-full p-2 border rounded"
                placeholder="Username"
                value={username}
                onChange={e => setUsername(e.target.value)}
            />
            <input
                className="w-full p-2 border rounded"
                placeholder="Email"
                value={email}
                onChange={e => setEmail(e.target.value)}
            />
            <div className="flex gap-2 items-center">
                <button
                    onClick={handleSubmit}
                    disabled={isLoading}
                    className="px-3 py-1 bg-blue-100 text-blue-700 rounded disabled:opacity-50"
                >
                    {isLoading ? "Loading..." : "Submit"}
                </button>
                {error && <span className="text-red-500 text-sm">{error}</span>}
            </div>
            <LogViewer logs={logs} className="h-32" />
        </div>
    );
}

type State = {
    username: string;
    email: string;
    isLoading: boolean;
    error: string;
};

type Action =
    | { type: 'SET_FIELD'; field: keyof State; value: string }
    | { type: 'SUBMIT_START' }
    | { type: 'SUBMIT_SUCCESS' }
    | { type: 'SUBMIT_ERROR'; error: string };

const initialState: State = {
    username: "",
    email: "",
    isLoading: false,
    error: ""
};

function reducer(state: State, action: Action): State {
    switch (action.type) {
        case 'SET_FIELD':
            return { ...state, [action.field]: action.value };
        case 'SUBMIT_START':
            return { ...state, isLoading: true, error: "" };
        case 'SUBMIT_SUCCESS':
            return { ...state, isLoading: false };
        case 'SUBMIT_ERROR':
            return { ...state, isLoading: false, error: action.error };
        default:
            return state;
    }
}

function ComplexUseReducer() {
    const { logs, addLog } = useLog();
    const [state, dispatch] = useReducer(reducer, initialState);

    const handleSubmit = () => {
        dispatch({ type: 'SUBMIT_START' });
        addLog("Dispatch: SUBMIT_START", 'info');

        setTimeout(() => {
            if (!state.username) {
                dispatch({ type: 'SUBMIT_ERROR', error: "Username required" });
                addLog("Dispatch: SUBMIT_ERROR", 'warn');
                return;
            }
            dispatch({ type: 'SUBMIT_SUCCESS' });
            addLog("Dispatch: SUBMIT_SUCCESS", 'render');
        }, 1000);
    };

    return (
        <div className="space-y-3">
            <input
                className="w-full p-2 border rounded"
                placeholder="Username"
                value={state.username}
                onChange={e => dispatch({ type: 'SET_FIELD', field: 'username', value: e.target.value })}
            />
            <input
                className="w-full p-2 border rounded"
                placeholder="Email"
                value={state.email}
                onChange={e => dispatch({ type: 'SET_FIELD', field: 'email', value: e.target.value })}
            />
            <div className="flex gap-2 items-center">
                <button
                    onClick={handleSubmit}
                    disabled={state.isLoading}
                    className="px-3 py-1 bg-blue-100 text-blue-700 rounded disabled:opacity-50"
                >
                    {state.isLoading ? "Loading..." : "Submit"}
                </button>
                {state.error && <span className="text-red-500 text-sm">{state.error}</span>}
            </div>
            <LogViewer logs={logs} className="h-32" />
        </div>
    );
}

const BAD_STATE_CODE = `function BadState() {
    const { logs, addLog } = useLog();
    let count = 0; // ❌ Normal variable

    const handleClick = () => {
        count++; // ❌ Mutation doesn't trigger re-render
        addLog(\`Count variable is now: \${count} (No Render)\`, 'warn');
        console.log("Count:", count);
    };

    return (
        <div className="space-y-4">
            {/* This will ALWAYS show 0 because the component doesn't re-render */}
            <div className="text-4xl font-bold text-slate-800">{count}</div>
            <button
                onClick={handleClick}
                className="px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 font-medium"
            >
                Increment Variable
            </button>
            <LogViewer logs={logs} />
        </div>
    );
}`;

const GOOD_STATE_CODE = `function GoodState() {
    const { logs, addLog } = useLog();
    const [count, setCount] = useState(0); // ✅ React State

    const handleClick = () => {
        // ✅ Updating state triggers a re-render
        setCount(c => {
            const newCount = c + 1;
            addLog(\`State updated to: \${newCount} (Trigger Render)\`, 'render');
            return newCount;
        });
    };

    return (
        <div className="space-y-4">
            {/* This updates automatically when state changes */}
            <div className="text-4xl font-bold text-emerald-800">{count}</div>
            <button
                onClick={handleClick}
                className="px-4 py-2 bg-emerald-100 text-emerald-700 rounded-lg hover:bg-emerald-200 font-medium"
            >
                Increment State
            </button>
            <LogViewer logs={logs} />
        </div>
    );
}`;

const BAD_OBJECT_CODE = `function BadObjectState() {
    const { logs, addLog } = useLog();
    const [user, setUser] = useState({ name: "John", age: 25 });

    const handleBirthday = () => {
        // ❌ BAD: Mutating state directly
        user.age += 1; 
        addLog(\`Mutated user.age to \${user.age} (No Re-render)\`, 'warn');
        
        // ❌ Even calling setUser(user) won't work because the reference hasn't changed!
        // React compares old === new, and since it's the same object, it bails out.
        setUser(user);
    };

    return (
        <div className="space-y-4">
            <div className="p-4 bg-slate-50 rounded-lg">
                <pre className="text-sm">{JSON.stringify(user, null, 2)}</pre>
            </div>
            <button
                onClick={handleBirthday}
                className="px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 font-medium"
            >
                Mutate Object
            </button>
            <LogViewer logs={logs} />
        </div>
    );
}`;

const GOOD_OBJECT_CODE = `function GoodObjectState() {
    const { logs, addLog } = useLog();
    const [user, setUser] = useState({ name: "John", age: 25 });

    const handleBirthday = () => {
        // ✅ GOOD: Creating a new object (Immutability)
        setUser(prev => {
            // Spread operator copies existing properties
            const next = { ...prev, age: prev.age + 1 };
            addLog(\`Created new object with age \${next.age}\`, 'render');
            return next;
        });
    };

    return (
        <div className="space-y-4">
            <div className="p-4 bg-slate-50 rounded-lg">
                <pre className="text-sm">{JSON.stringify(user, null, 2)}</pre>
            </div>
            <button
                onClick={handleBirthday}
                className="px-4 py-2 bg-emerald-100 text-emerald-700 rounded-lg hover:bg-emerald-200 font-medium"
            >
                Update Immutably
            </button>
            <LogViewer logs={logs} />
        </div>
    );
}`;

const COMPLEX_STATE_CODE = `function ComplexUseState() {
    const { logs, addLog } = useLog();
    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async () => {
        setIsLoading(true);
        setError("");
        addLog("Starting submit...", 'info');

        // Simulate API
        setTimeout(() => {
            if (!username) {
                setIsLoading(false);
                setError("Username required");
                addLog("Error: Username required", 'warn');
                return;
            }
            setIsLoading(false);
            addLog("Submit success!", 'render');
        }, 1000);
    };

    return (
        <div className="space-y-3">
            <input
                className="w-full p-2 border rounded"
                placeholder="Username"
                value={username}
                onChange={e => setUsername(e.target.value)}
            />
            <input
                className="w-full p-2 border rounded"
                placeholder="Email"
                value={email}
                onChange={e => setEmail(e.target.value)}
            />
            <div className="flex gap-2 items-center">
                <button
                    onClick={handleSubmit}
                    disabled={isLoading}
                    className="px-3 py-1 bg-blue-100 text-blue-700 rounded disabled:opacity-50"
                >
                    {isLoading ? "Loading..." : "Submit"}
                </button>
                {error && <span className="text-red-500 text-sm">{error}</span>}
            </div>
            <LogViewer logs={logs} className="h-32" />
        </div>
    );
}`;

const COMPLEX_REDUCER_CODE = `function ComplexUseReducer() {
    const { logs, addLog } = useLog();
    const [state, dispatch] = useReducer(reducer, initialState);

    const handleSubmit = () => {
        dispatch({ type: 'SUBMIT_START' });
        addLog("Dispatch: SUBMIT_START", 'info');

        setTimeout(() => {
            if (!state.username) {
                dispatch({ type: 'SUBMIT_ERROR', error: "Username required" });
                addLog("Dispatch: SUBMIT_ERROR", 'warn');
                return;
            }
            dispatch({ type: 'SUBMIT_SUCCESS' });
            addLog("Dispatch: SUBMIT_SUCCESS", 'render');
        }, 1000);
    };

    return (
        <div className="space-y-3">
            <input
                className="w-full p-2 border rounded"
                placeholder="Username"
                value={state.username}
                onChange={e => dispatch({ type: 'SET_FIELD', field: 'username', value: e.target.value })}
            />
            <input
                className="w-full p-2 border rounded"
                placeholder="Email"
                value={state.email}
                onChange={e => dispatch({ type: 'SET_FIELD', field: 'email', value: e.target.value })}
            />
            <div className="flex gap-2 items-center">
                <button
                    onClick={handleSubmit}
                    disabled={state.isLoading}
                    className="px-3 py-1 bg-blue-100 text-blue-700 rounded disabled:opacity-50"
                >
                    {state.isLoading ? "Loading..." : "Submit"}
                </button>
                {state.error && <span className="text-red-500 text-sm">{state.error}</span>}
            </div>
            <LogViewer logs={logs} className="h-32" />
        </div>
    );
}`;
