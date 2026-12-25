import { expect, it } from "vitest";
import { readable, readTyped, retryLink } from "@/lib/retry";

it("brings every name and the one to fix back to the form", () => {
  const typed = { names: ["right", "wrong", "third"], fix: 1 };
  const { searchParams } = new URL(retryLink(typed), "https://x.test");
  expect(readTyped({ name: searchParams.getAll("name"), fix: searchParams.get("fix")! })).toEqual(typed);
  expect(retryLink({ names: [""] })).toBe("/");
});

it("survives odd names in the address", () => {
  expect(readable("%E0%A4%A")).toBe("%E0%A4%A");
  expect(readable("a%20b")).toBe("a b");
  expect(readTyped({ name: "solo", fix: "nope" })).toEqual({ names: ["solo"] });
});
