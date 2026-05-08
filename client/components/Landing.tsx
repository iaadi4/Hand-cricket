"use client";

import { Loader2 } from "lucide-react";

interface LandingProps {
  onFindMatch: () => void;
  isSearching: boolean;
}

export function Landing({ onFindMatch, isSearching }: LandingProps) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="w-full max-w-md rounded-xl border bg-card text-card-foreground shadow">
        <div className="flex flex-col space-y-1.5 p-6">
          <h3 className="font-semibold leading-none tracking-tight text-2xl text-center">Hand Cricket</h3>
          <p className="text-sm text-muted-foreground text-center pt-2">Play hand cricket online against real players.</p>
        </div>
        <div className="p-6 pt-0 flex flex-col gap-4">
          <button
            onClick={onFindMatch}
            disabled={isSearching}
            className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground shadow hover:bg-primary/90 h-10 px-4 py-2 w-full cursor-pointer"
          >
            {isSearching ? (
              <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Searching...</>
            ) : (
              "Find Match"
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
