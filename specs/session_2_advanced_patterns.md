# Session 2: Advanced Patterns & React 18 Features

## Goal
Complete the React 18 learning journey by implementing advanced patterns and APIs that were not covered in Session 1, focusing on external store integration and modern data fetching patterns.

## Planned Milestones

### 1. External Store Integration
**Feature**: `useSyncExternalStore`
- **Purpose**: Subscribe to external (non-React) stores in a way that's compatible with concurrent rendering.
- **Learning Objectives**:
  - Understand the difference between React state and external stores
  - Learn how to safely subscribe to browser APIs (e.g., `window.matchMedia`, `navigator.onLine`)
  - Implement custom stores (e.g., localStorage observer, URL state)
  - Understand why `useSyncExternalStore` is needed for concurrent React

**Planned Examples**:
1. **Browser API Integration**:
   - Media query listener (responsive design without CSS)
   - Online/Offline status (comparing with `useState` + `useEffect` approach)
   - Browser history state
   
2. **Custom External Stores**:
   - Simple pub/sub store implementation
   - LocalStorage reactive store
   - Integration with existing vanilla JS stores

3. **Bad vs. Good Patterns**:
   - ❌ Using `useEffect` + `useState` for external subscriptions (tearing issues)
   - ✅ Using `useSyncExternalStore` for safe concurrent subscriptions

---

### 2. Suspense for Data Fetching
**Feature**: `<Suspense>` + Data Loading Patterns
- **Purpose**: Enable declarative loading states and better user experience during async operations.
- **Learning Objectives**:
  - Understand Suspense boundaries and error boundaries
  - Learn how to integrate Suspense with data fetching
  - Implement streaming/progressive loading patterns
  - Combine with `useTransition` for smooth UX

**Planned Examples**:
1. **Basic Suspense**:
   - Code splitting with `React.lazy`
   - Multiple Suspense boundaries
   - Nested Suspense (waterfall vs. parallel loading)

2. **Data Fetching Integration**:
   - Simple cache implementation compatible with Suspense
   - Fetching with `use()` Hook (React 19 preview, if applicable to 18.3 context)
   - Combining `useTransition` + Suspense for non-blocking navigation

3. **Real-World Patterns**:
   - List + Detail view with Suspense
   - Prefetching strategies
   - Error boundaries + Suspense boundaries together

4. **Bad vs. Good Patterns**:
   - ❌ Manual loading state management everywhere
   - ❌ Suspense without error boundaries
   - ✅ Declarative Suspense boundaries at route/component level
   - ✅ Strategic error boundary placement

---

### 3. Interactive Quizzes (Optional Enhancement)
- Add interactive quizzes for Session 1 & 2 content
- Multiple choice questions about hook dependencies, closure pitfalls, etc.
- Instant feedback with explanations

---

### 4. UI Enhancements (Optional Polish)
- Add smooth transitions when navigating between examples
- Animations for component lifecycle visualization in LogViewer
- Improved syntax highlighting theme

---

## Technical Requirements
- Maintain TypeScript strict mode
- Follow React 18.3 best practices
- Add comprehensive inline comments explaining "why" not just "what"
- Ensure all examples work with existing SplitScreen and LogViewer components

## Success Criteria
- [ ] `useSyncExternalStore` module with 3+ practical examples
- [ ] Suspense module demonstrating lazy loading, data fetching, and progressive rendering
- [ ] All examples include "Bad" vs. "Good" comparison
- [ ] Documentation updated in README.md
- [ ] Browser-tested for correctness and performance

## Out of Scope
- Server-Side Rendering (SSR) or Server Components (React 19+)
- Third-party data fetching libraries (React Query, SWR, etc.)
- Third-party state management (Redux, Zustand, etc.)
- Full-stack integration (backends, databases, etc.)

## References
- [React 18 useSyncExternalStore](https://react.dev/reference/react/useSyncExternalStore)
- [React 18 Suspense for Data Fetching](https://react.dev/reference/react/Suspense)
- [Building Your Own Cache](https://react.dev/reference/react/use#building-your-own-cache)
