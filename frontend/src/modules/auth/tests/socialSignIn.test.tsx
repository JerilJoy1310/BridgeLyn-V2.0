/**
 * Social sign-in visibility: an unconfigured provider shows developers a setup
 * hint but renders nothing in a production build, so the public site never
 * offers a sign-in button that cannot work.
 */
import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { GoogleButton } from "../components/GoogleButton";
import { LinkedInButton } from "../components/LinkedInButton";
import { socialButtonVisible } from "../components/socialConfig";

describe("socialButtonVisible", () => {
  it("shows a configured provider", () => {
    expect(socialButtonVisible("123-abc.apps.googleusercontent.com", false)).toBe(true);
  });

  it("hides an unconfigured provider in production builds", () => {
    expect(socialButtonVisible("", false)).toBe(false);
  });

  it("keeps the setup hint visible in development", () => {
    expect(socialButtonVisible("", true)).toBe(true);
  });
});

describe("social buttons without a client ID", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("show developers a setup hint", () => {
    render(<GoogleButton />);
    expect(screen.getByRole("status")).toHaveTextContent("VITE_GOOGLE_OAUTH_CLIENT_ID");
  });

  it("render nothing in a production build", () => {
    vi.stubEnv("DEV", false);
    const { container } = render(
      <>
        <GoogleButton />
        <LinkedInButton />
      </>,
    );
    expect(container).toBeEmptyDOMElement();
  });
});
