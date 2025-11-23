import { useState, type ReactNode } from "react";
import { cn } from "../lib/utils";
import { ChevronDown, ChevronRight, Code } from "lucide-react";

interface SplitScreenProps {
    left: ReactNode;
    right: ReactNode;
    leftTitle?: string;
    rightTitle?: string;
    leftCode?: string;
    rightCode?: string;
    className?: string;
}

export function SplitScreen({
    left, right,
    leftTitle = "Bad / Old", rightTitle = "Good / New",
    leftCode, rightCode,
    className
}: SplitScreenProps) {
    return (
        <div className={cn("grid grid-cols-1 lg:grid-cols-2 gap-6", className)}>
            <div className="flex flex-col space-y-4">
                <div className="flex items-center justify-between pb-2 border-b border-red-100">
                    <h3 className="font-bold text-red-600 flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-red-500" />
                        {leftTitle}
                    </h3>
                </div>
                <div className="bg-white rounded-xl border border-red-100 shadow-sm p-6 min-h-[300px] relative overflow-hidden flex flex-col">
                    <div className="flex-1">
                        {left}
                    </div>
                    {leftCode && <CodeBlock code={leftCode} />}
                </div>
            </div>

            <div className="flex flex-col space-y-4">
                <div className="flex items-center justify-between pb-2 border-b border-emerald-100">
                    <h3 className="font-bold text-emerald-600 flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-emerald-500" />
                        {rightTitle}
                    </h3>
                </div>
                <div className="bg-white rounded-xl border border-emerald-100 shadow-sm p-6 min-h-[300px] relative overflow-hidden flex flex-col">
                    <div className="flex-1">
                        {right}
                    </div>
                    {rightCode && <CodeBlock code={rightCode} />}
                </div>
            </div>
        </div>
    );
}

import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';

function CodeBlock({ code }: { code: string }) {
    const [isOpen, setIsOpen] = useState(false);

    if (!code) return null;

    return (
        <div className="mt-6 border-t border-slate-100 pt-4">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center gap-2 text-xs font-medium text-slate-500 hover:text-blue-600 transition-colors mb-2"
            >
                <Code size={14} />
                {isOpen ? "Hide Code" : "Show Code"}
                {isOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
            </button>

            {isOpen && (
                <div className="rounded-lg overflow-hidden shadow-inner border border-slate-200 text-xs">
                    <SyntaxHighlighter
                        language="typescript"
                        style={vscDarkPlus}
                        customStyle={{ margin: 0, padding: '1rem' }}
                        wrapLongLines={true}
                    >
                        {code}
                    </SyntaxHighlighter>
                </div>
            )}
        </div>
    );
}
