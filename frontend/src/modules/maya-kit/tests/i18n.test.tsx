/**
 * Languages (ADR-029): twelve choices, each named in its own script; picking
 * one switches the app, sets the page language, remembers the choice, and the
 * shell's menus speak it. Strings without a translation stay in English.
 */
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { LayoutDashboard } from "lucide-react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { AppShell } from "../nav/AppShell";
import { ThemeProvider } from "../theme/ThemeProvider";
import { LANGUAGE_STORAGE_KEY, i18n, setLanguage } from "../i18n/i18n";
import { LanguageSwitcher } from "../i18n/LanguageSwitcher";
import { LANGUAGES, isLanguageCode, languageFor } from "../i18n/languages";

afterEach(async () => {
  await setLanguage("en");
  window.localStorage.clear();
});

describe("languages", () => {
  it("offers English and eleven Indian languages, each in its own script", () => {
    expect(LANGUAGES).toHaveLength(12);
    expect(languageFor("ml").native).toBe("മലയാളം");
    expect(languageFor("xx").code).toBe("en");
    expect(isLanguageCode("ta")).toBe(true);
    expect(isLanguageCode("fr")).toBe(false);
  });

  it("switches the app from the menu and remembers the choice", async () => {
    const onChange = vi.fn();
    render(<LanguageSwitcher display="label" onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: /Language: English/ }));
    const menu = screen.getByRole("menu");
    expect(within(menu).getAllByRole("menuitem")).toHaveLength(12);
    fireEvent.click(within(menu).getByText("हिन्दी"));

    await waitFor(() => expect(onChange).toHaveBeenCalledWith("hi"));
    expect(document.documentElement.lang).toBe("hi");
    expect(window.localStorage.getItem(LANGUAGE_STORAGE_KEY)).toBe("hi");
    expect(screen.getByRole("button", { name: "भाषा: हिन्दी" })).toBeInTheDocument();
  });

  it("puts the shell's menus, title and sign-out in the chosen language", async () => {
    await setLanguage("ta");
    render(
      <ThemeProvider>
        <AppShell
        title="Dashboard"
        description="Not translated on purpose"
        navItems={[
          { section: "Overview", label: "Dashboard", path: "/student/dashboard", icon: LayoutDashboard },
          { section: "Grow", label: "Learn", path: "/learn", icon: LayoutDashboard },
        ]}
        currentPath="/learn/paths/backend-engineer"
        onNavigate={() => {}}
        onSignOut={() => {}}
        />
      </ThemeProvider>,
    );
    expect(screen.getAllByText("கற்றல்").length).toBeGreaterThan(0);
    expect(screen.getAllByRole("button", { name: "வெளியேறு" }).length).toBeGreaterThan(0);
    expect(screen.getByText("Not translated on purpose")).toBeInTheDocument();
    // A deeper page keeps its nav item lit.
    const learn = screen.getAllByRole("button", { name: /கற்றல்/ })[0];
    expect(learn).toHaveAttribute("aria-current", "page");
  });

  it("falls back to English for anything without a translation", async () => {
    await setLanguage("bn");
    expect(i18n.t("A sentence nobody translated")).toBe("A sentence nobody translated");
    expect(i18n.t("Language")).toBe("ভাষা");
  });
});
