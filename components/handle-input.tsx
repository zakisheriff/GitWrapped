"use client";

import { GlassInput } from "@zakisheriff/liquid-glass";

type Props = { value: string; onChange: (value: string) => void; placeholder: string; label: string };

export const cleanHandle = (value: string) => encodeURIComponent(value.trim().replace(/^@/, ""));

/**
 * Looks someone up, never signs anyone in. Browsers guess "login" from the word
 * username, so this is a search field and avoids that word in anything they read.
 */
export function HandleInput({ value, onChange, placeholder, label }: Props) {
  return (
    <GlassInput
      type="search" name="handle" value={value} onChange={(event) => onChange(event.target.value)}
      placeholder={placeholder} aria-label={label} tint="var(--ink)" required
      autoComplete="off" autoCapitalize="none" autoCorrect="off" spellCheck={false} enterKeyHint="go"
      data-1p-ignore="true" data-lpignore="true" data-bwignore="true" data-form-type="other"
    />
  );
}
