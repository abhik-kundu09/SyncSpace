"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Dispatch, SetStateAction } from "react";
import { INITIAL_DEMO_DATA } from "./demo-data";
import type { DemoWorkspaceData } from "./types";

const STORAGE_KEY = "syncspace:projects-demo:v1";

export type DemoStorageStatus = "loading" | "saved" | "unavailable";

function cloneInitialData(): DemoWorkspaceData {
  return JSON.parse(JSON.stringify(INITIAL_DEMO_DATA)) as DemoWorkspaceData;
}

function isDemoWorkspaceData(value: unknown): value is DemoWorkspaceData {
  if (!value || typeof value !== "object") return false;
  const candidate = value as { projects?: unknown; tasks?: unknown };
  return (
    Array.isArray(candidate.projects) &&
    Array.isArray(candidate.tasks) &&
    candidate.projects.every(
      (item) =>
        !!item &&
        typeof item === "object" &&
        typeof (item as { id?: unknown }).id === "string" &&
        typeof (item as { workspaceSlug?: unknown }).workspaceSlug === "string",
    ) &&
    candidate.tasks.every(
      (item) =>
        !!item &&
        typeof item === "object" &&
        typeof (item as { id?: unknown }).id === "string" &&
        typeof (item as { projectId?: unknown }).projectId === "string",
    )
  );
}

function applyUpdate(
  current: DemoWorkspaceData,
  update: SetStateAction<DemoWorkspaceData>,
): DemoWorkspaceData {
  return typeof update === "function"
    ? (update as (previous: DemoWorkspaceData) => DemoWorkspaceData)(current)
    : update;
}

/**
 * Browser-only demo persistence. Updates are written synchronously when the
 * action is dispatched, rather than relying only on a later React effect.
 * This avoids losing the latest state during route changes or refreshes.
 */
export function useDemoWorkspaceData() {
  const [data, setDataState] = useState<DemoWorkspaceData>(cloneInitialData);
  const [ready, setReady] = useState(false);
  const [storageStatus, setStorageStatus] = useState<DemoStorageStatus>("loading");

  const dataRef = useRef<DemoWorkspaceData>(data);
  const readyRef = useRef(false);
  const pendingUpdatesRef = useRef<SetStateAction<DemoWorkspaceData>[]>([]);

  const persist = useCallback((next: DemoWorkspaceData): boolean => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      setStorageStatus("saved");
      return true;
    } catch (error) {
      console.error("SyncSpace could not save demo data to localStorage.", error);
      setStorageStatus("unavailable");
      return false;
    }
  }, []);

  const setData = useCallback<Dispatch<SetStateAction<DemoWorkspaceData>>>((update) => {
    // Preserve any action that arrives before browser storage has hydrated.
    if (!readyRef.current) {
      pendingUpdatesRef.current.push(update);
      return;
    }

    const next = applyUpdate(dataRef.current, update);
    if (next === dataRef.current) return;

    // Update the ref first so back-to-back actions never use stale state.
    dataRef.current = next;
    setDataState(next);
    persist(next);
  }, [persist]);

  useEffect(() => {
    let loaded = cloneInitialData();
    let shouldWriteInitial = false;
    let storageReadable = true;

    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        shouldWriteInitial = true;
      } else {
        const parsed: unknown = JSON.parse(raw);
        if (isDemoWorkspaceData(parsed)) {
          loaded = parsed;
        } else {
          // Recover gracefully from an incomplete or outdated demo payload.
          shouldWriteInitial = true;
        }
      }
    } catch (error) {
      storageReadable = false;
      console.error("SyncSpace could not read demo data from localStorage.", error);
    }

    // Apply any early actions to the loaded value instead of overwriting them.
    const pending = pendingUpdatesRef.current.splice(0);
    for (const update of pending) loaded = applyUpdate(loaded, update);

    dataRef.current = loaded;
    setDataState(loaded);
    readyRef.current = true;
    setReady(true);

    if (storageReadable) {
      if (shouldWriteInitial || pending.length > 0) {
        persist(loaded);
      } else {
        setStorageStatus("saved");
      }
    } else {
      setStorageStatus("unavailable");
    }

    // Keep open tabs in sync when demo data is changed in another tab.
    const handleStorage = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY) return;

      if (event.newValue === null) {
        const reset = cloneInitialData();
        dataRef.current = reset;
        setDataState(reset);
        setStorageStatus("saved");
        return;
      }

      try {
        const parsed: unknown = JSON.parse(event.newValue);
        if (!isDemoWorkspaceData(parsed)) return;
        dataRef.current = parsed;
        setDataState(parsed);
        setStorageStatus("saved");
      } catch (error) {
        console.error("SyncSpace received invalid demo data from another tab.", error);
        setStorageStatus("unavailable");
      }
    };

    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, [persist]);

  return { data, setData, ready, storageStatus };
}
