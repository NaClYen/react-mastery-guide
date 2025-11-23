import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

export function Home() {
    return (
        <div className="space-y-8">
            <div className="space-y-4">
                <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
                    Master React through <span className="text-blue-600">Comparison</span>
                </h1>
                <p className="text-lg text-slate-600 max-w-2xl">
                    Learn React best practices, hooks, and patterns by comparing "Bad" vs "Good" implementations side-by-side.
                    Interactive examples help you build a strong mental model.
                </p>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                <Card
                    title="Fundamentals"
                    description="Master useState, useReducer, and the core render loop."
                    link="/fundamentals/state"
                    color="bg-blue-500"
                />
                <Card
                    title="Effects & Lifecycle"
                    description="Understand dependency arrays and cleanup functions properly."
                    link="/fundamentals/effects"
                    color="bg-indigo-500"
                />
                <Card
                    title="Performance"
                    description="Learn when to memoize and how to avoid wasted renders."
                    link="/advanced/performance"
                    color="bg-emerald-500"
                />
            </div>
        </div>
    );
}

function Card({ title, description, link, color }: { title: string, description: string, link: string, color: string }) {
    return (
        <Link to={link} className="group block p-6 bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-all hover:border-blue-200">
            <div className={`w-10 h-10 rounded-lg ${color} mb-4 flex items-center justify-center text-white font-bold`}>
                {title[0]}
            </div>
            <h3 className="text-lg font-semibold text-slate-900 group-hover:text-blue-600 transition-colors">
                {title}
            </h3>
            <p className="mt-2 text-slate-500 text-sm">
                {description}
            </p>
            <div className="mt-4 flex items-center text-sm font-medium text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity">
                Start Learning <ArrowRight size={16} className="ml-1" />
            </div>
        </Link>
    );
}
