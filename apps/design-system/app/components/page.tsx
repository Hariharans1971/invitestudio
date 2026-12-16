"use client";

import { useState } from "react";
import { Badge, Button, Card, Field, Input, Select, Textarea } from "@invitestudio/ui";

export default function ComponentsPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="ds-section">
      <h1 className="ds-h1">Components</h1>
      <p className="mt-3 text-[var(--is-color-ink-700)]">
        Shared primitives from <code>packages/ui</code> — the same components render in
        the customer app and here. Usage examples below are live.
      </p>

      <h2 className="ds-h2">Buttons</h2>
      <div className="ds-card flex flex-wrap items-center gap-3">
        <Button>Primary</Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="ghost">Ghost</Button>
        <Button variant="danger">Danger</Button>
        <Button loading>Loading</Button>
        <Button disabled>Disabled</Button>
      </div>

      <h2 className="ds-h2">Form</h2>
      <div className="ds-card max-w-md space-y-4">
        <Field label="Email" htmlFor="ds-email" required error={error} hint="We'll send a 6-digit code">
          <Input
            id="ds-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onBlur={() => setError(email && !email.includes("@") ? "Enter a valid email address" : null)}
            placeholder="you@example.com"
          />
        </Field>
        <Field label="Ceremony" htmlFor="ds-select">
          <Select id="ds-select" defaultValue="">
            <option value="">— choose —</option>
            <option>Muhurtham</option>
            <option>Reception</option>
          </Select>
        </Field>
        <Field label="Address" htmlFor="ds-textarea">
          <Textarea id="ds-textarea" placeholder="1 Anna Salai, Chennai" />
        </Field>
      </div>

      <h2 className="ds-h2">Badges</h2>
      <div className="ds-card flex flex-wrap gap-2">
        <Badge>neutral</Badge>
        <Badge tone="success">published</Badge>
        <Badge tone="warning">pending</Badge>
        <Badge tone="danger">blocking</Badge>
        <Badge tone="info">test mode</Badge>
      </div>

      <h2 className="ds-h2">Card</h2>
      <Card className="max-w-md p-5">
        <p className="font-display text-lg">Sri Krishna Mandapam</p>
        <p className="mt-1 text-sm text-[var(--is-color-ink-700)]">1 Anna Salai, Chennai · 06:30 IST</p>
      </Card>
    </div>
  );
}
