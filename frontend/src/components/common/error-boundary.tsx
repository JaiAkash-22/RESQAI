import * as React from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = {
    hasError: false,
    errorMessage: "",
  };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || "An unexpected UI error occurred.",
    };
  }

  private handleReset = () => {
    this.setState({ hasError: false, errorMessage: "" });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="mx-auto flex min-h-[50vh] max-w-lg items-center justify-center p-6">
          <div className="w-full space-y-4">
            <Alert variant="destructive">
              <AlertTriangle />
              <AlertTitle>Something went wrong</AlertTitle>
              <AlertDescription>{this.state.errorMessage}</AlertDescription>
            </Alert>
            <Button variant="outline" onClick={this.handleReset}>
              <RotateCcw />
              Try again
            </Button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
