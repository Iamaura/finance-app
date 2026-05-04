"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { setApiKey } from "@/actions/settings";

export function SettingsForm({ initialValue }: { initialValue: string }) {
  const [value, setValue] = useState(initialValue);
  const [pending, startTransition] = useTransition();

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      try {
        await setApiKey(value);
        toast.success("API key saved");
      } catch {
        toast.error("Failed to save");
      }
    });
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-4 max-w-md">
      <div className="grid gap-2">
        <Label htmlFor="apiKey">Alpha Vantage API key</Label>
        <Input
          id="apiKey"
          type="password"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Enter API key"
          autoComplete="off"
        />
        <p className="text-xs text-muted-foreground">
          Get a free key at{" "}
          <a
            href="https://www.alphavantage.co/support/#api-key"
            target="_blank"
            rel="noreferrer"
            className="underline"
          >
            alphavantage.co
          </a>
          . Stored locally in your SQLite database.
        </p>
      </div>
      <div>
        <Button type="submit" disabled={pending}>
          {pending ? "Saving…" : "Save"}
        </Button>
      </div>
    </form>
  );
}
