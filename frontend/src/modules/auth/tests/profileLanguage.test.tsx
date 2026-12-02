/**
 * The interface language follows the person (ADR-029): a device where they've
 * picked a language keeps it and saves it to the profile; a device where they
 * never picked one follows the profile.
 */
import { configureStore } from "@reduxjs/toolkit";
import { render, waitFor } from "@testing-library/react";
import { Provider } from "react-redux";
import { afterEach, describe, expect, it, vi } from "vitest";

import { currentLanguage, setLanguage } from "@bridgelyn/maya-kit";
import type { User } from "@bridgelyn/shared-types";

const updateMe = vi.hoisted(() => vi.fn());

vi.mock("../api/auth", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../api/auth")>();
  return { ...actual, authApi: { ...actual.authApi, updateMe } };
});

import { useProfileLanguage } from "../hooks/useProfileLanguage";
import authReducer from "../store/authSlice";

const USER: User = {
  id: "u1",
  email: "meera@example.com",
  full_name: "Meera N",
  role: "student",
  email_verified: true,
  date_joined: "2026-11-01T00:00:00Z",
  language: "en",
};

function Probe() {
  useProfileLanguage();
  return null;
}

function renderWith(user: User) {
  const base = authReducer(undefined, { type: "init" });
  const store = configureStore({ reducer: { auth: authReducer }, preloadedState: { auth: { ...base, user } } });
  render(
    <Provider store={store}>
      <Probe />
    </Provider>,
  );
  return store;
}

afterEach(async () => {
  updateMe.mockReset();
  await setLanguage("en");
  window.localStorage.clear();
});

describe("useProfileLanguage", () => {
  it("adopts the language saved on the profile", async () => {
    renderWith({ ...USER, language: "ta" });
    await waitFor(() => expect(currentLanguage()).toBe("ta"));
    expect(updateMe).not.toHaveBeenCalled();
  });

  it("saves a language picked before signing in to an English profile", async () => {
    await setLanguage("hi");
    updateMe.mockResolvedValue({ ...USER, language: "hi" });
    const store = renderWith(USER);
    await waitFor(() => expect(updateMe).toHaveBeenCalledWith({ language: "hi" }));
    await waitFor(() => expect(store.getState().auth.user?.language).toBe("hi"));
  });

  it("keeps the language picked on this device over the profile's, and saves it", async () => {
    await setLanguage("ml");
    updateMe.mockResolvedValue({ ...USER, language: "ml" });
    renderWith({ ...USER, language: "hi" });
    await waitFor(() => expect(updateMe).toHaveBeenCalledWith({ language: "ml" }));
    expect(currentLanguage()).toBe("ml");
  });

  it("leaves an English profile alone when nothing was picked here", async () => {
    renderWith(USER);
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(updateMe).not.toHaveBeenCalled();
    expect(currentLanguage()).toBe("en");
  });
});
