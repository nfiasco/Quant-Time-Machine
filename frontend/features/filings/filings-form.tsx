"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { FileTextIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { CompanyPicker } from "@/features/filings/company-picker";
import {
  validateValues,
  valuesKey,
  type FieldErrors,
  type FilingsValues,
  type ParamName,
} from "@/features/filings/params";
import type { CompanyOptions } from "@/lib/companies";
import { filingsHref } from "@/lib/filings";
import { formatEtDateTime, toEtDateTime } from "@/lib/time";

const PARAMS: readonly ParamName[] = ["ticker", "as_of"];
const ERROR_ID: Record<ParamName, string> = {
  ticker: "filings-ticker-error",
  as_of: "filings-as_of-error",
};

type FilingsFormProps = {
  /** `valuesKey` of the URL's values. When it changes on back or forward, the form resets. */
  urlKey: string;
  /** What the URL holds. */
  initialValues: FilingsValues;
  /** Problems with the URL, and the API's errors for its fields. */
  serverErrors: FieldErrors;
  companies: CompanyOptions;
  /** What the status line says while nothing loads. */
  status: string;
  /** One more line under the company's error from the API, or null. */
  tickerHint: string | null;
};

/**
 * The filing timeline's controls (S9.4): a company, and the knowledge time T, which is now
 * unless a date is chosen. Submitting writes them into the URL, which the page reads, so
 * the URL always holds the view. While the next view loads, the form carries
 * `data-pending`, which dims the results (GUIDELINES.md §6).
 */
export function FilingsForm({
  urlKey,
  initialValues,
  serverErrors,
  companies,
  status,
  tickerHint,
}: FilingsFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [values, setValues] = useState(initialValues);
  const [clientErrors, setClientErrors] = useState<FieldErrors>({});
  // Fields edited since the page loaded: their server errors no longer apply.
  const [edited, setEdited] = useState<readonly ParamName[]>([]);
  const [syncedKey, setSyncedKey] = useState(urlKey);
  const [expectedKey, setExpectedKey] = useState<string | null>(null);
  const [pendingLabel, setPendingLabel] = useState("");

  // The URL changed. After this form's own submit, keep what's in the form (edits made
  // while it loaded included); after back or forward, show what the URL now holds.
  if (urlKey !== syncedKey) {
    setSyncedKey(urlKey);
    setExpectedKey(null);
    setEdited([]);
    if (urlKey !== expectedKey) {
      setValues(initialValues);
      setClientErrors({});
    }
  }

  const errors: FieldErrors = {};
  for (const name of PARAMS) {
    const message = clientErrors[name] ?? (edited.includes(name) ? undefined : serverErrors[name]);
    if (message) errors[name] = message;
  }
  const showHint = Boolean(tickerHint && errors.ticker && !clientErrors.ticker);

  function update(name: ParamName, patch: Partial<FilingsValues>) {
    setValues((current) => ({ ...current, ...patch }));
    setClientErrors((current) => {
      if (!(name in current)) return current;
      const next = { ...current };
      delete next[name];
      return next;
    });
    setEdited((current) => (current.includes(name) ? current : [...current, name]));
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // Read in the event handler, never while rendering: the clock differs per render.
    const { errors: found, query } = validateValues(values, toEtDateTime(new Date()));
    setClientErrors(found);
    if (!query) {
      document.getElementById(found.ticker ? "filings-ticker" : "filings-date")?.focus();
      return;
    }

    const key = valuesKey(values);
    setEdited([]);
    setPendingLabel(
      `${query.ticker} at ${query.moment ? formatEtDateTime(query.moment) : "this moment"}`,
    );
    if (key === urlKey) {
      // Same view: ask the server again rather than pushing a duplicate history entry.
      startTransition(() => router.refresh());
      return;
    }
    setExpectedKey(key);
    startTransition(() => router.push(filingsHref(query), { scroll: false }));
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h2>Choose a company</h2>
        </CardTitle>
        <CardDescription className="text-pretty">
          See each 10-K and 10-Q against the end of the period it reports on. The address updates,
          so the link always reproduces what you see.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form
          noValidate
          onSubmit={handleSubmit}
          data-pending={isPending ? "" : undefined}
          className="flex flex-col gap-6"
        >
          <div className="grid gap-6 lg:grid-cols-2">
            <Field data-invalid={errors.ticker ? true : undefined}>
              <FieldLabel htmlFor="filings-ticker">Company</FieldLabel>
              <CompanyPicker
                id="filings-ticker"
                value={values.ticker}
                onChange={(ticker) => update("ticker", { ticker })}
                companies={companies}
                invalid={Boolean(errors.ticker)}
                describedBy={errors.ticker ? ERROR_ID.ticker : "filings-ticker-help"}
              />
              <FieldDescription id="filings-ticker-help" className="text-xs">
                A ticker means the company that used it at T, so FB is Facebook in 2020.
              </FieldDescription>
              {errors.ticker ? (
                <FieldError id={ERROR_ID.ticker}>
                  {errors.ticker}
                  {showHint ? <span className="mt-1 block">{tickerHint}</span> : null}
                </FieldError>
              ) : null}
            </Field>

            <FieldSet aria-describedby={errors.as_of ? ERROR_ID.as_of : undefined}>
              <FieldLegend variant="label">Known at (ET)</FieldLegend>
              <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,9rem)] gap-2">
                <Field data-invalid={errors.as_of ? true : undefined}>
                  <FieldLabel htmlFor="filings-date" className="text-xs font-normal">
                    Date
                  </FieldLabel>
                  <Input
                    id="filings-date"
                    type="date"
                    value={values.date}
                    onChange={(event) => update("as_of", { date: event.target.value })}
                    aria-invalid={errors.as_of ? true : undefined}
                    aria-describedby={errors.as_of ? ERROR_ID.as_of : "filings-time-help"}
                    className="font-mono tabular-nums"
                  />
                </Field>
                <Field data-invalid={errors.as_of ? true : undefined}>
                  <FieldLabel htmlFor="filings-time" className="text-xs font-normal">
                    Time
                  </FieldLabel>
                  <Input
                    id="filings-time"
                    type="time"
                    step={60}
                    value={values.time}
                    disabled={!values.date}
                    onChange={(event) => update("as_of", { time: event.target.value })}
                    aria-invalid={errors.as_of ? true : undefined}
                    aria-describedby={errors.as_of ? ERROR_ID.as_of : "filings-time-help"}
                    className="font-mono tabular-nums"
                  />
                </Field>
              </div>
              <FieldDescription
                id="filings-time-help"
                className="flex flex-wrap items-center gap-x-2 text-xs"
              >
                <span>Leave the date blank for now. A date alone means 9:30 AM ET.</span>
                {values.date ? (
                  <Button
                    type="button"
                    variant="link"
                    size="xs"
                    className="h-auto px-0"
                    onClick={() => update("as_of", { date: "", time: "" })}
                  >
                    Use now
                  </Button>
                ) : null}
              </FieldDescription>
              {errors.as_of ? <FieldError id={ERROR_ID.as_of}>{errors.as_of}</FieldError> : null}
            </FieldSet>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
            <Button type="submit" className="sm:self-start">
              {isPending ? (
                <Spinner aria-hidden data-icon="inline-start" />
              ) : (
                <FileTextIcon data-icon="inline-start" />
              )}
              Show the filings
            </Button>
            <p role="status" className="text-xs text-pretty text-muted-foreground">
              {isPending ? `Loading the filings of ${pendingLabel}…` : status}
            </p>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
