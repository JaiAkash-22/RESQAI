import * as React from "react";
import { motion } from "motion/react";
import { AlertCircle, CheckCircle2, Info, Sparkles } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { fadeInUp } from "@/lib/motion";

export function App() {
  const [note, setNote] = React.useState("");
  const [confirmedValue, setConfirmedValue] = React.useState<string | null>(
    null,
  );
  const [validationError, setValidationError] = React.useState<string | null>(
    null,
  );

  const hasError = Boolean(validationError);
  const canReset =
    note.length > 0 || confirmedValue !== null || Boolean(validationError);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = note.trim();
    if (!trimmed) {
      setConfirmedValue(null);
      setValidationError("Please enter a value before verifying state.");
      return;
    }
    setValidationError(null);
    setConfirmedValue(trimmed);
  };

  const handleReset = () => {
    setNote("");
    setConfirmedValue(null);
    setValidationError(null);
  };

  return (
    <AppShell>
      <motion.div
        variants={fadeInUp}
        initial="hidden"
        animate="visible"
        className="mx-auto max-w-2xl space-y-6"
      >
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="success">Environment Ready</Badge>
            <Badge variant="outline">React + TypeScript + Tailwind v4</Badge>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            Hackathon Starter Foundation
          </h1>
          <p className="text-sm text-muted-foreground sm:text-base">
            Clean, themeable workspace with essential UI primitives, error
            boundaries, and test tooling configured.
          </p>
        </div>

        <Alert variant="info">
          <Info aria-hidden="true" />
          <AlertTitle>Ready for your problem statement</AlertTitle>
          <AlertDescription>
            Replace this starter view inside <code>src/App.tsx</code> once your
            application scope and optional backend are defined.
          </AlertDescription>
        </Alert>

        <Card>
          <form onSubmit={handleSubmit} noValidate>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="size-4 text-primary" aria-hidden="true" />
                UI &amp; Theme Sanity Check
              </CardTitle>
              <CardDescription>
                Verify input focus, button variants, animations, and light/dark
                theme contrast before building features.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label
                  htmlFor="scratch-input"
                  className="block text-sm font-medium leading-none"
                >
                  Scratch input
                </label>
                <div className="flex flex-col gap-3 sm:flex-row">
                  <Input
                    id="scratch-input"
                    placeholder="Type anything to test input & state..."
                    value={note}
                    aria-invalid={hasError}
                    aria-describedby={
                      hasError ? "scratch-input-error" : undefined
                    }
                    onChange={(e) => {
                      setNote(e.target.value);
                      if (validationError) setValidationError(null);
                      if (confirmedValue !== null) setConfirmedValue(null);
                    }}
                  />
                  <Button type="submit" className="shrink-0">
                    Verify State
                  </Button>
                </div>
                {validationError && (
                  <p
                    id="scratch-input-error"
                    role="alert"
                    className="flex items-center gap-1.5 text-sm text-destructive"
                  >
                    <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
                    <span>{validationError}</span>
                  </p>
                )}
              </div>

              {confirmedValue !== null && (
                <div
                  role="status"
                  aria-live="polite"
                  className="flex items-center gap-2 text-sm text-success"
                >
                  <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
                  <span>Interactive state active: &quot;{confirmedValue}&quot;</span>
                </div>
              )}
            </CardContent>
            <CardFooter className="flex-col items-start gap-3 border-t text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
              <span>Components: Button, Card, Input, Badge, Alert, AppShell</span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={!canReset}
                onClick={handleReset}
              >
                Reset
              </Button>
            </CardFooter>
          </form>
        </Card>
      </motion.div>
    </AppShell>
  );
}

export default App;
