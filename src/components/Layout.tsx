import { Link, Outlet, useLocation } from "react-router-dom";
import { cn } from "../lib/utils";
import { BookOpen, Layers, Zap, Box, Layout as LayoutIcon, Activity, Database, Loader } from "lucide-react";

const NAV_ITEMS = [
    { path: "/", label: "Introduction", icon: BookOpen },
    { path: "/fundamentals/state", label: "State Management", icon: Layers },
    { path: "/fundamentals/effects", label: "Effects & Lifecycle", icon: Activity },
    { path: "/intermediate/context", label: "Context & Data Flow", icon: Box },
    { path: "/intermediate/refs", label: "Refs & Imperative", icon: Zap },
    { path: "/intermediate/custom-hooks", label: "Custom Hooks", icon: Zap },
    { path: "/advanced/performance", label: "Performance", icon: Activity },
    { path: "/advanced/concurrency", label: "React 18 Concurrency", icon: LayoutIcon },
    { path: "/advanced/external-store", label: "External Stores", icon: Database },
    { path: "/advanced/suspense", label: "Suspense & Data", icon: Loader },
];

export function Layout() {
    const location = useLocation();

    return (
        <div className="flex h-screen bg-slate-50 text-slate-900 font-sans">
            {/* Sidebar */}
            <aside className="w-64 bg-white border-r border-slate-200 flex flex-col">
                <div className="p-6 border-b border-slate-100">
                    <h1 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                        React Mastery
                    </h1>
                    <p className="text-xs text-slate-500 mt-1">Interactive Learning</p>
                </div>

                <nav className="flex-1 overflow-y-auto p-4 space-y-1">
                    {NAV_ITEMS.map((item) => {
                        const Icon = item.icon;
                        const isActive = location.pathname === item.path;

                        return (
                            <Link
                                key={item.path}
                                to={item.path}
                                className={cn(
                                    "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                                    isActive
                                        ? "bg-blue-50 text-blue-700"
                                        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                                )}
                            >
                                <Icon size={18} />
                                {item.label}
                            </Link>
                        );
                    })}
                </nav>

                <div className="p-4 border-t border-slate-100 text-xs text-slate-400 text-center">
                    React 18.3 • TypeScript
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 overflow-y-auto">
                <div className="max-w-5xl mx-auto p-8">
                    <Outlet />
                </div>
            </main>
        </div>
    );
}
