# Session 1: Initial Setup & Core Features

## Goal
Establish the foundation for an interactive React learning project and implement core educational modules covering concepts from React fundamentals to advanced features (up to React 18.3).

## Milestones Achieved

### 1. Project Initialization & Architecture
- **Tech Stack**: Initialized project with Vite, React 18.3, TypeScript, and Tailwind CSS v4.
- **Package Management**: Used `pnpm` for efficient dependency handling.
- **Routing**: Configured `react-router-dom` for navigation between learning modules.
- **Layout**: Created a responsive shell with sidebar navigation (`Layout.tsx`).

### 2. Core UI Components
- **SplitScreen**: A reusable component for side-by-side comparisons of "Bad/Old" vs. "Good/New" code patterns.
  - *Enhancement*: Added collapsible source code viewers with syntax highlighting (`react-syntax-highlighter`).
- **LogViewer**: A utility component to visualize component renders, effects, and logs in real-time.
  - *Fix*: Resolved a scrolling issue where log updates caused the entire page to jump; implemented contained scrolling using `scrollTop`.

### 3. Educational Content Modules
Implemented a comprehensive set of interactive examples:

#### Fundamentals
- **State Management**: Demonstrated `useState` vs. mutation, immutable updates, and `useReducer`.
- **Effects & Lifecycle**: Illustrated `useEffect` dependency pitfalls (stale closures) and proper cleanup.

#### Intermediate Concepts
- **Context API**: Showcased Prop Drilling vs. Context and performance optimizations (splitting context).
- **Refs & Imperative Code**: Covered `useRef` for mutable values/DOM access, `useImperativeHandle`, and `useId`.
- **Custom Hooks**: Refactored duplicated logic into reusable hooks (`useOnlineStatus`) and used `useDebugValue`.

#### Advanced & Performance
- **Optimization**: Demonstrated `useMemo` for expensive calculations and `useCallback` for referential equality.
- **Concurrency (React 18)**: Implemented `useTransition` for non-blocking updates and `useDeferredValue` for responsive inputs.

## Technical Highlights
- **Tailwind CSS v4**: Successfully integrated the latest alpha version of Tailwind.
- **Code Quality**: All examples are typed with TypeScript and follow modern React best practices.
- **Developer Experience**: Added detailed comments in code examples to explain "Why" certain patterns are used.

## Scope Limitations
- **Excluded Hooks**: `useLayoutEffect` and `useInsertionEffect` are currently excluded as they are rarely used in typical application code.
- **External Stores**: `useSyncExternalStore` is mentioned in planning but not yet implemented in this session.

## Next Steps
- Explore adding interactive quizzes.
- Further UI polish (animations).
- Potential addition of Suspense for Data Fetching examples.
