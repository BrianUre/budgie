"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { z } from "zod";
import {
  contributorPermissionSchema,
  type ContributorAccess,
} from "@/types/contributor-permission";

/**
 * `NODE_ENV` is inlined at build time, so production bundles compile every
 * dev-tools branch down to dead code.
 */
export const IS_DEV_TOOLS_ENABLED = process.env.NODE_ENV === "development";

const STORAGE_KEY = "budgie:dev-access-override";

const accessOverrideSchema = z.object({
  isAdmin: z.boolean(),
  permissions: z.array(contributorPermissionSchema),
});

type DevAccessOverrideContextValue = {
  /** Access to pretend to have, or `null` to use the real access. */
  override: ContributorAccess | null;
  setOverride: (override: ContributorAccess | null) => void;
};

const DevAccessOverrideContext = createContext<DevAccessOverrideContextValue>({
  override: null,
  setOverride: () => {},
});

function readStoredOverride(): ContributorAccess | null {
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (raw === null) {
    return null;
  }
  try {
    const parsed = accessOverrideSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

/**
 * Holds the local-development "pretend to be another role" override. It only
 * changes what the UI shows: the server still enforces the real permissions.
 * Outside development the override is always `null`.
 */
export function DevAccessOverrideProvider({
  children,
}: {
  children: React.ReactNode;
}): React.ReactElement {
  const [override, setOverrideState] = useState<ContributorAccess | null>(null);

  // Read after mount so the server render and first client render match.
  useEffect(() => {
    if (!IS_DEV_TOOLS_ENABLED) {
      return;
    }
    setOverrideState(readStoredOverride());
  }, []);

  function setOverride(next: ContributorAccess | null): void {
    setOverrideState(next);
    if (next === null) {
      window.localStorage.removeItem(STORAGE_KEY);
      return;
    }
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }

  const value: DevAccessOverrideContextValue = IS_DEV_TOOLS_ENABLED
    ? { override, setOverride }
    : { override: null, setOverride: () => {} };

  return (
    <DevAccessOverrideContext.Provider value={value}>
      {children}
    </DevAccessOverrideContext.Provider>
  );
}

export function useDevAccessOverride(): DevAccessOverrideContextValue {
  return useContext(DevAccessOverrideContext);
}
