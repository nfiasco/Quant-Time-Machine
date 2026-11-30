"use client";

import { useState } from "react";
import { CheckIcon, ChevronsUpDownIcon, CornerDownLeftIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { TICKER_PATTERN, matchCompany, type CompanyOptions } from "@/lib/companies";
import { formatEtDate, parseAsOf } from "@/lib/time";

type CompanyPickerProps = {
  /** The trigger's id, so the field's label names it. */
  id: string;
  /** The chosen ticker, or "". */
  value: string;
  onChange: (ticker: string) => void;
  /** The universe at the URL's moment, which the page loaded. */
  companies: CompanyOptions;
  invalid?: boolean;
  describedBy?: string;
};

/**
 * Picks one company: search the universe at the page's moment, or type any ticker, since
 * funds and companies outside the universe have filings too. shadcn's combobox recipe for
 * Radix, a Popover around a Command, like the Time Machine's ticker picker.
 */
export function CompanyPicker({
  id,
  value,
  onChange,
  companies,
  invalid,
  describedBy,
}: CompanyPickerProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const listMoment = parseAsOf(companies.asOf);
  const chosen = companies.options.find((option) => option.ticker === value);
  const typed = search.trim().toUpperCase();
  // Offer free entry only when no listed company already answers the search, so typing
  // "apple" finds AAPL instead of offering a ticker called APPLE.
  const canUse =
    TICKER_PATTERN.test(typed) &&
    typed !== value &&
    !companies.options.some((option) => matchCompany(option.ticker, search, [option.name]) >= 0.7);

  function choose(ticker: string) {
    onChange(ticker);
    setOpen(false);
    setSearch("");
  }

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) setSearch("");
      }}
    >
      <PopoverTrigger asChild>
        <Button
          id={id}
          type="button"
          variant="outline"
          role="combobox"
          aria-expanded={open}
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
          className="w-full justify-between font-normal aria-invalid:border-destructive"
        >
          {value ? (
            <span className="flex min-w-0 items-baseline gap-2">
              <span className="font-mono font-medium">{value}</span>
              {chosen ? (
                <span className="truncate text-muted-foreground">{chosen.name}</span>
              ) : null}
            </span>
          ) : (
            <span className="text-muted-foreground">Search companies or type a ticker</span>
          )}
          <ChevronsUpDownIcon data-icon="inline-end" className="opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-(--radix-popover-trigger-width) min-w-72 p-0">
        <Command label="Search companies" filter={matchCompany}>
          <CommandInput
            placeholder="Ticker or company name"
            value={search}
            onValueChange={setSearch}
          />
          <CommandList>
            <CommandEmpty>
              {companies.options.length ? "No company in the list matches." : "No suggestions."}
            </CommandEmpty>
            {companies.options.length > 0 ? (
              <CommandGroup
                heading={
                  listMoment ? `In the universe on ${formatEtDate(listMoment)}` : "In the universe"
                }
              >
                {companies.options.map((option) => (
                  <CommandItem
                    key={option.ticker}
                    value={option.ticker}
                    keywords={[option.name]}
                    data-checked={option.ticker === value}
                    onSelect={() => choose(option.ticker)}
                  >
                    <span className="w-14 shrink-0 font-mono text-xs font-medium">
                      {option.ticker}
                    </span>
                    <span className="min-w-0 truncate text-muted-foreground">{option.name}</span>
                    {option.ticker === value ? (
                      <>
                        <CheckIcon aria-hidden className="ml-auto" />
                        <span className="sr-only">, chosen</span>
                      </>
                    ) : null}
                  </CommandItem>
                ))}
              </CommandGroup>
            ) : null}
            {canUse ? (
              <CommandGroup forceMount heading="Not in the list?">
                <CommandItem forceMount value={`use ${typed}`} onSelect={() => choose(typed)}>
                  <CornerDownLeftIcon />
                  Use <span className="font-mono font-medium">{typed}</span>
                </CommandItem>
              </CommandGroup>
            ) : null}
          </CommandList>
          {companies.note ? (
            <p className="border-t px-3 py-2 text-xs text-pretty text-muted-foreground">
              {companies.note}
            </p>
          ) : null}
        </Command>
      </PopoverContent>
    </Popover>
  );
}
