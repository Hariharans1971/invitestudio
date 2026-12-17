"use client";

import { useState } from "react";
import { Badge, Button, Card, Field, Input, Select, Textarea } from "@invitestudio/ui";
import { LiveCountdown } from "@/components/card/LiveCountdown";
import { CalendarActions } from "@/components/card/CalendarActions";

export default function ComponentsPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-4xl tracking-tight">Components</h1>
        <p className="mt-3 text-[var(--is-color-ink-700)]">
          Shared primitives from <code>@invitestudio/ui</code> plus ceremonial greeting card modules.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3 rounded-[14px] border border-[var(--is-color-ink-800)]/12 bg-white p-5">
        <Button>Primary</Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="ghost">Ghost</Button>
        <Button variant="danger">Danger</Button>
        <Button loading>Loading</Button>
      </div>

      <div className="max-w-md space-y-4 rounded-[14px] border border-[var(--is-color-ink-800)]/12 bg-white p-5">
        <Field label="Email" htmlFor="ds-email" required error={error}>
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

      <div className="flex flex-wrap gap-2 rounded-[14px] border border-[var(--is-color-ink-800)]/12 bg-white p-5">
        <Badge>neutral</Badge>
        <Badge tone="success">published</Badge>
        <Badge tone="warning">pending</Badge>
        <Badge tone="danger">blocking</Badge>
        <Badge tone="info">test mode</Badge>
      </div>

      <Card className="max-w-md p-5">
        <p className="font-display text-lg">Sri Krishna Mandapam</p>
        <p className="mt-1 text-sm text-[var(--is-color-ink-700)]">1 Anna Salai, Chennai · 06:30 IST</p>
        <LiveCountdown targetIso="2027-02-10T06:30:00+05:30" accent="#5c1a20" fg="#1f1a14" compact />
        <CalendarActions
          title="Karthik & Priya"
          ceremonyName="Muhurtham"
          date="2027-02-10"
          startTime="06:30"
          endTime="08:30"
          location="Sri Krishna Mandapam, Chennai"
          accent="#5c1a20"
          fg="#1f1a14"
        />
      </Card>
    </div>
  );
}
