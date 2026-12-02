import { useCallback, useEffect, useRef } from "react";

import {
  currentLanguage,
  hasStoredLanguage,
  isLanguageCode,
  setLanguage,
  type LanguageCode,
} from "@bridgelyn/maya-kit";

import { authApi } from "../api/auth";
import { setUser } from "../store/authSlice";
import { useAppDispatch, useAppSelector } from "../store/hooks";

/**
 * Keeps the interface language and the signed-in person's profile in step
 * (ADR-029), so Jo answers in the language they're reading:
 * - a device where they've picked a language keeps it, and saves it to the
 *   profile if the profile says otherwise (the latest choice wins);
 * - a device where they've never picked one follows the profile;
 * - picking a language while signed in saves it (the returned function).
 */
export function useProfileLanguage(): (code: LanguageCode) => Promise<void> {
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const synced = useRef<string | null>(null);

  const save = useCallback(
    async (code: LanguageCode) => {
      try {
        dispatch(setUser(await authApi.updateMe({ language: code })));
      } catch {
        // Offline: the choice still applies on this device.
      }
    },
    [dispatch],
  );

  useEffect(() => {
    if (!user || synced.current === user.id) return;
    synced.current = user.id;
    const saved = isLanguageCode(user.language) ? user.language : "en";
    const here = currentLanguage();
    if (hasStoredLanguage()) {
      if (here !== saved) void save(here);
    } else if (saved !== here) {
      void setLanguage(saved);
    }
  }, [user, save]);

  return save;
}
