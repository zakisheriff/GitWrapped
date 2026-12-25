import { expect, it } from "vitest";
import { readable, readTyped, retryLink } from "@/lib/retry";

it("brings both names and the one to fix back to the form", () => {
  const typed = { you: "right", friend: "wrong", fix: "friend" as const };
  const query = Object.fromEntries(new URL(retryLink(typed), "https://x.test").searchParams);
  expect(readTyped(query)).toEqual(typed);
  expect(retryLink({ you: "" })).toBe("/");
});

it("survives odd names in the address", () => {
  expect(readable("%E0%A4%A")).toBe("%E0%A4%A");
  expect(readable("a%20b")).toBe("a b");
  expect(readTyped({ you: ["a", "b"], fix: "nope" })).toEqual({});
});
