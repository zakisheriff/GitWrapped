"use client";

import { GlassInput } from "@zakisheriff/liquid-glass";

type Props = { value: string; onChange: (value: string) => void; placeholder?: string; label: string; required?: boolean };

/** Reads as "username". The invisible joiner in the middle stops browsers from offering passwords for it. */
const USERNAME = "user\u2060name";

/** GitHub names never have spaces, so any that were typed or pasted are dropped. */
export const cleanHandle = (value: string) => encodeURIComponent(value.replace(/\s/g, "").replace(/^@/, ""));

/**
 * Looks someone up, never signs anyone in. Browsers guess "login" from the word
 * username, so this is a search field and avoids that word in anything they read.
 */
export function HandleInput({ value, onChange, placeholder = USERNAME, label, required = true }: Props) {
  return (
    <GlassInput
      type="search" name="handle" value={value} onChange={(event) => onChange(event.target.value)}
      placeholder={placeholder} aria-label={label} tint="var(--ink)" required={required}
      autoComplete="off" autoCapitalize="none" autoCorrect="off" spellCheck={false} enterKeyHint="go"
      data-1p-ignore="true" data-lpignore="true" data-bwignore="true" data-form-type="other"
    />
  );
}
