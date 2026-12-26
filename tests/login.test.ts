import { readdirSync } from "node:fs";
import { expect, it } from "vitest";
import { loginFrom, PAGES, storyPath } from "@/lib/login";
import { versusPath } from "@/lib/versus";

it("knows every page a username could clash with", () => {
  const folders = readdirSync("app", { withFileTypes: true }).filter((entry) => entry.isDirectory()).map(({ name }) => name);
  const pages = folders.filter((name) => /^[a-z\d-]+$/.test(name));
  expect(PAGES).toEqual(expect.arrayContaining(pages));
});

it("never sends a username to a page of the site", () => {
  expect(storyPath("torvalds")).toBe("/torvalds");
  expect(storyPath("blog")).toBe("/@blog");
  expect(versusPath(["Demo"])).toBe("/@Demo");
  expect(storyPath("robots.txt")).toBe("/@robots.txt");
  expect(versusPath(["blog", "demo"])).toBe("/vs/blog/demo");
});

it("reads the name back from the address", () => {
  expect(["%40blog", "@blog", "blog"].map(loginFrom)).toEqual(["blog", "blog", "blog"]);
});
