/** Every path's art key has its own scene (ADR-030); unknown keys fall back to the career scene. */
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { PathArt } from "../components/PathArt";

const KEYS = [
  "git", "python", "dsa", "system", "genai", "security", "mentor", "backend", "frontend", "data", "ai", "devops",
  "research", "career", "java", "javascript", "sql", "cloud", "mobile", "testing", "design", "dataeng", "linux", "embedded",
];

function scene(art: string): string {
  const { container, unmount } = render(<PathArt art={art} seed="same" />);
  // Generated ids (useId) differ per render; the drawing is what matters.
  const html = container.innerHTML.replace(/avatar-[^"')]+/g, "avatar");
  unmount();
  return html;
}

describe("PathArt", () => {
  it("draws a distinct scene for every path", () => {
    const drawn = KEYS.map(scene);
    expect(new Set(drawn).size).toBe(KEYS.length);
  });

  it("falls back to the career scene for an unknown key", () => {
    expect(scene("not-a-scene")).toBe(scene("career"));
  });
});
