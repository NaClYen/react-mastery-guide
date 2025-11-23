import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Layout } from "./components/Layout";
import { Home } from "./pages/Home";
import { StateModule } from "./pages/fundamentals/State";
import { EffectsModule } from "./pages/fundamentals/Effects";
import { ContextModule } from "./pages/intermediate/Context";
import { RefsModule } from "./pages/intermediate/Refs";
import { CustomHooksModule } from "./pages/intermediate/CustomHooks";
import { PerformanceModule } from "./pages/advanced/Performance";
import { ConcurrencyModule } from "./pages/advanced/Concurrency";
import { ExternalStoreModule } from "./pages/advanced/ExternalStore";
import { SuspensePatternsModule } from "./pages/advanced/SuspensePatterns";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />

          {/* Placeholder routes for now */}
          <Route path="fundamentals/state" element={<StateModule />} />
          <Route path="fundamentals/effects" element={<EffectsModule />} />
          <Route path="intermediate/context" element={<ContextModule />} />
          <Route path="intermediate/refs" element={<RefsModule />} />
          <Route path="intermediate/custom-hooks" element={<CustomHooksModule />} />
          <Route path="advanced/performance" element={<PerformanceModule />} />
          <Route path="advanced/concurrency" element={<ConcurrencyModule />} />
          <Route path="advanced/external-store" element={<ExternalStoreModule />} />
          <Route path="advanced/suspense" element={<SuspensePatternsModule />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
