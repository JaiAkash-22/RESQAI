import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { MotionConfig } from "motion/react";
import { App } from "@/App";
import { ErrorBoundary } from "@/components/common/error-boundary";
import { ThemeProvider } from "@/components/common/theme-provider";
import "@/index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      <ThemeProvider defaultTheme="system">
        <ErrorBoundary>
          <App />
        </ErrorBoundary>
      </ThemeProvider>
    </MotionConfig>
  </StrictMode>,
);
