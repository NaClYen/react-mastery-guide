# Advanced React Patterns & Best Practices

## Project Overview

This repository serves as an educational resource for mastering advanced React 18+ features, performance optimization techniques, and strict code quality standards. It demonstrates real-world patterns for building scalable, high-performance applications.

## Key Topics

### ⚡ Concurrency & Suspense

- **Suspense Data Fetching**: Implementing "Render-as-you-fetch" patterns.
- **useTransition**: Managing non-urgent state updates to keep the UI responsive.
- **useDeferredValue**: Deferring re-renders for heavy UI updates.

### 🔄 State Management

- **useSyncExternalStore**: Tearing-free integration with external mutable sources.
- **Context API Optimization**: Preventing unnecessary re-renders with split contexts.

### 🚀 Performance

- **Render Optimization**: Techniques to minimize commit phases.
- **Memoization**: Strategic use of `useMemo` and `useCallback`.

### 🛡️ Code Quality

- **Strict TypeScript**: No `any`, explicit interfaces for all props.
- **Lint-First Workflow**: Comprehensive ESLint configuration including `react-compiler` and `react-hooks` rules.

## Project Structure

- `src/pages/advanced/`: Core educational examples (Concurrency, Effects, Performance).
- `docs/`: Technical guides, retrospectives, and linting rules.
- `specs/`: Project specifications and audit reports.

## Getting Started

1. **Install dependencies**:

   ```bash
   pnpm install
   ```

2. **Start the development server**:
   ```bash
   pnpm dev
   ```

## Linting

We enforce a "Lint-First" development philosophy. Run the linter to ensure code quality:

```bash
pnpm lint
```
