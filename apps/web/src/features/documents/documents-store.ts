"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const STORAGE_KEY = "syncspace:documents:v1";

export type WorkspaceDocument = {
  id: string;
  workspaceSlug: string;
  projectId: string;
  title: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
};

type CreateDocumentInput = {
  id?: string;
  workspaceSlug: string;
  projectId: string;
  title: string;
  createdBy?: string;
};

function isWorkspaceDocument(value: unknown): value is WorkspaceDocument {
  if (!value || typeof value !== "object") return false;
  const item = value as Partial<WorkspaceDocument>;
  return (
    typeof item.id === "string" &&
    typeof item.workspaceSlug === "string" &&
    typeof item.projectId === "string" &&
    typeof item.title === "string" &&
    typeof item.createdBy === "string" &&
    typeof item.createdAt === "string" &&
    typeof item.updatedAt === "string"
  );
}

function parseDocuments(raw: string | null): WorkspaceDocument[] {
  if (!raw) return [];
  const parsed: unknown = JSON.parse(raw);
  if (!Array.isArray(parsed)) return [];
  return parsed.filter(isWorkspaceDocument);
}

export function useWorkspaceDocuments() {
  const [documents, setDocuments] = useState<WorkspaceDocument[]>([]);
  const [ready, setReady] = useState(false);
  const [storageAvailable, setStorageAvailable] = useState(true);
  const documentsRef = useRef<WorkspaceDocument[]>([]);

  const commit = useCallback((next: WorkspaceDocument[]) => {
    documentsRef.current = next;
    setDocuments(next);

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      setStorageAvailable(true);
      return true;
    } catch (error) {
      console.error("SyncSpace could not save document metadata in this browser.", error);
      setStorageAvailable(false);
      return false;
    }
  }, []);

  useEffect(() => {
    let initial: WorkspaceDocument[] = [];

    try {
      initial = parseDocuments(window.localStorage.getItem(STORAGE_KEY));
      setStorageAvailable(true);
    } catch (error) {
      console.error("SyncSpace could not read document metadata from this browser.", error);
      setStorageAvailable(false);
    }

    documentsRef.current = initial;
    setDocuments(initial);
    setReady(true);

    const handleStorage = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY) return;

      try {
        const next = parseDocuments(event.newValue);
        documentsRef.current = next;
        setDocuments(next);
        setStorageAvailable(true);
      } catch (error) {
        console.error("SyncSpace received invalid document metadata from another tab.", error);
      }
    };

    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  const createDocument = useCallback(
    (input: CreateDocumentInput): WorkspaceDocument => {
      if (!ready) throw new Error("Document library is still loading. Try again in a moment.");

      const now = new Date().toISOString();
      const document: WorkspaceDocument = {
        id: input.id ?? crypto.randomUUID(),
        workspaceSlug: input.workspaceSlug,
        projectId: input.projectId,
        title: input.title.trim() || "Untitled document",
        createdBy: input.createdBy ?? "You",
        createdAt: now,
        updatedAt: now,
      };

      const next = [document, ...documentsRef.current];
      if (!commit(next)) {
        throw new Error("Document details could not be saved in this browser. Check browser storage settings and try again.");
      }
      return document;
    },
    [commit, ready],
  );

  const ensureDocument = useCallback(
    (input: CreateDocumentInput & { id: string }): WorkspaceDocument => {
      const existing = documentsRef.current.find(
        (item) => item.id === input.id && item.workspaceSlug === input.workspaceSlug && item.projectId === input.projectId,
      );
      if (existing) return existing;
      return createDocument(input);
    },
    [createDocument],
  );

  const renameDocument = useCallback(
    (documentId: string, title: string) => {
      const normalizedTitle = title.trim();
      if (!normalizedTitle) return false;

      const next = documentsRef.current.map((item) =>
        item.id === documentId
          ? { ...item, title: normalizedTitle, updatedAt: new Date().toISOString() }
          : item,
      );
      return commit(next);
    },
    [commit],
  );

  const deleteDocument = useCallback(
    (documentId: string) => {
      return commit(documentsRef.current.filter((item) => item.id !== documentId));
    },
    [commit],
  );

  return {
    documents,
    ready,
    storageAvailable,
    createDocument,
    ensureDocument,
    renameDocument,
    deleteDocument,
  };
}
