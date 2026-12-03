"use client";

import { useEffect, useMemo, useState } from "react";
import {
  HocuspocusProviderWebsocketComponent,
  HocuspocusRoom,
  useHocuspocusAwareness,
  useHocuspocusConnectionStatus,
  useHocuspocusProvider,
  useHocuspocusSyncStatus,
} from "@hocuspocus/provider-react";
import Collaboration from "@tiptap/extension-collaboration";
import CollaborationCaret from "@tiptap/extension-collaboration-caret";
import Placeholder from "@tiptap/extension-placeholder";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import {
  Bold,
  Code2,
  Heading1,
  Heading2,
  Italic,
  List,
  ListOrdered,
  Minus,
  Quote,
  Redo2,
  Undo2,
  Wifi,
  WifiOff,
  type LucideIcon,
} from "lucide-react";
import styles from "./collaborative-editor.module.css";

type Props = { documentName: string };
type Identity = { name: string; color: string };
type AwarenessUser = { clientId: number; name?: string; color?: string };
type ConnectionStatus = "connecting" | "connected" | "disconnected";
type SyncStatus = "synced" | "syncing";
type HocuspocusProvider = ReturnType<typeof useHocuspocusProvider>;

const CURSOR_COLORS = [
  "#1E6B62",
  "#3568A8",
  "#A65331",
  "#A94360",
  "#4E6692",
  "#5C702F",
  "#855A91",
  "#216D78",
];

const SESSION_IDENTITY_KEY = "syncspace:collaborator-identity:v1";
const COLLABORATION_URL = process.env.NEXT_PUBLIC_HOCUSPOCUS_URL?.trim();
const COLLABORATION_TOKEN = process.env.NEXT_PUBLIC_SYNCSPACE_COLLAB_TOKEN?.trim();

function readOrCreateIdentity(): Identity {
  try {
    const raw = window.sessionStorage.getItem(SESSION_IDENTITY_KEY);
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (
        parsed &&
        typeof parsed === "object" &&
        typeof (parsed as Identity).name === "string" &&
        typeof (parsed as Identity).color === "string"
      ) {
        return parsed as Identity;
      }
    }
  } catch (error) {
    console.warn("SyncSpace could not read the local collaboration profile.", error);
  }

  const suffix = Math.floor(100 + Math.random() * 900);
  const colorIndex = suffix % CURSOR_COLORS.length;
  const identity = { name: `Guest ${suffix}`, color: CURSOR_COLORS[colorIndex] };

  try {
    window.sessionStorage.setItem(SESSION_IDENTITY_KEY, JSON.stringify(identity));
  } catch (error) {
    console.warn("SyncSpace could not save the local collaboration profile.", error);
  }

  return identity;
}

export function CollaborativeDocumentRoom({ documentName }: Props) {
  const [authenticationError, setAuthenticationError] = useState<string | null>(null);

  if (!COLLABORATION_URL || !COLLABORATION_TOKEN) {
    return (
      <div className="rounded-card border border-warning-bg bg-warning-bg/40 p-4 text-sm text-text-primary">
        <p className="font-semibold">Collaboration is not configured yet.</p>
        <p className="mt-1 leading-6 text-text-secondary">
          Add the Hocuspocus URL and local development token to <code className="rounded bg-surface px-1.5 py-0.5">apps/web/.env.local</code>, then restart the Next.js server. See <code>docs/phase-3-collaborative-documents.md</code>.
        </p>
      </div>
    );
  }

  return (
    <HocuspocusProviderWebsocketComponent url={COLLABORATION_URL}>
      <HocuspocusRoom
        name={documentName}
        token={COLLABORATION_TOKEN}
        onAuthenticationFailed={({ reason }) => {
          setAuthenticationError(reason || "The collaboration server rejected this connection.");
        }}
        onAuthenticated={() => setAuthenticationError(null)}
      >
        <CollaborativeEditorCanvas authenticationError={authenticationError} />
      </HocuspocusRoom>
    </HocuspocusProviderWebsocketComponent>
  );
}

/**
 * This component waits for a browser-only guest identity before mounting the
 * Tiptap editor. In the earlier implementation, useEditor() was first called
 * with an empty extensions array while identity was null. That creates a
 * ProseMirror schema without the required `doc` top node and throws a RangeError.
 */
function CollaborativeEditorCanvas({ authenticationError }: { authenticationError: string | null }) {
  const provider = useHocuspocusProvider();
  const connectionStatus = useHocuspocusConnectionStatus();
  const syncStatus = useHocuspocusSyncStatus();
  const awareness = useHocuspocusAwareness();
  const [identity, setIdentity] = useState<Identity | null>(null);

  useEffect(() => {
    setIdentity(readOrCreateIdentity());
  }, []);

  if (!identity) {
    return <div className="h-[440px] rounded-card border border-border bg-surface" aria-label="Preparing shared editor" />;
  }

  return (
    <CollaborativeEditorInstance
      provider={provider}
      connectionStatus={connectionStatus}
      syncStatus={syncStatus}
      awareness={awareness as unknown as AwarenessUser[]}
      identity={identity}
      authenticationError={authenticationError}
    />
  );
}

function CollaborativeEditorInstance({
  provider,
  connectionStatus,
  syncStatus,
  awareness,
  identity,
  authenticationError,
}: {
  provider: HocuspocusProvider;
  connectionStatus: ConnectionStatus;
  syncStatus: SyncStatus;
  awareness: AwarenessUser[];
  identity: Identity;
  authenticationError: string | null;
}) {
  // This editor is mounted only after identity is available, so StarterKit
  // (including the required `doc` top node) is always present on first render.
  const extensions = useMemo(
    () => [
      StarterKit.configure({ undoRedo: false }),
      Placeholder.configure({ placeholder: "Start writing your project notes…" }),
      Collaboration.configure({ document: provider.document }),
      CollaborationCaret.configure({
        provider,
        user: { name: identity.name, color: identity.color },
      }),
    ],
    [identity, provider],
  );

  const editor = useEditor(
    {
      extensions,
      immediatelyRender: false,
      editable: false,
      editorProps: {
        attributes: {
          class: "syncspace-tiptap",
          role: "textbox",
          "aria-label": "Collaborative document editor",
          "aria-multiline": "true",
        },
      },
    },
    [extensions],
  );

  // The provider's sync status changes to "syncing" after every local edit.
  // It is a save indicator, not an editor lock. Only wait for the first
  // successful document sync before enabling editing; keep the editor enabled
  // during subsequent background syncs so each keystroke does not lock it.
  const [hasCompletedInitialSync, setHasCompletedInitialSync] = useState(false);

  useEffect(() => {
    if (connectionStatus === "connected" && syncStatus === "synced") {
      setHasCompletedInitialSync(true);
    }
  }, [connectionStatus, syncStatus]);

  const readyToEdit =
    connectionStatus === "connected" &&
    hasCompletedInitialSync &&
    !authenticationError;

  useEffect(() => {
    if (!editor) return;
    editor.setEditable(readyToEdit);
  }, [editor, readyToEdit]);

  const collaborators = useMemo(
    () => awareness
      .filter((user) => typeof user.name === "string" && user.name.trim().length > 0)
      .slice(0, 5),
    [awareness],
  );

  if (!editor) {
    return <div className="h-[440px] rounded-card border border-border bg-surface" aria-label="Preparing shared editor" />;
  }

  const connectionLabel = authenticationError
    ? "Access unavailable"
    : connectionStatus === "connected"
      ? syncStatus === "synced" ? "Connected" : "Saving changes"
      : connectionStatus === "connecting"
        ? "Connecting"
        : "Collaboration offline";

  const connectionClass = authenticationError || connectionStatus === "disconnected"
    ? "bg-warning-bg text-warning-fg"
    : connectionStatus === "connected" && syncStatus === "synced"
      ? "bg-success-bg text-success-fg"
      : "bg-surface-subtle text-text-secondary";

  return (
    <div className={styles.editorFrame}>
      <div className="flex flex-col gap-3 border-b border-border px-3 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-4">
        <div className="flex min-w-0 items-center gap-2">
          {connectionStatus === "connected" ? <Wifi size={15} className="shrink-0 text-success-fg" /> : <WifiOff size={15} className="shrink-0 text-text-muted" />}
          <span className={`inline-flex max-w-full items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium ${connectionClass}`} aria-live="polite">
            {connectionLabel}
          </span>
          <span className="truncate text-xs text-text-muted">Editing as {identity.name}</span>
        </div>

        <div className="flex min-w-0 items-center justify-between gap-3 sm:justify-end">
          <div className="flex items-center -space-x-2" aria-label={`${collaborators.length} collaborator${collaborators.length === 1 ? "" : "s"} online`}>
            {collaborators.map((user) => (
              <span
                key={user.clientId}
                title={user.name}
                className="flex size-8 items-center justify-center rounded-full border-2 border-surface text-[10px] font-semibold text-white"
                style={{ backgroundColor: user.color || "#1E6B62" }}
              >
                {user.name?.slice(0, 1).toUpperCase()}
              </span>
            ))}
            {collaborators.length === 0 && <span className="text-xs text-text-muted">No one else here</span>}
          </div>
          <span className="shrink-0 text-xs text-text-muted">{collaborators.length} online</span>
        </div>
      </div>

      {authenticationError ? (
        <div className="border-b border-warning-bg bg-warning-bg/40 px-4 py-3 text-sm text-warning-fg">
          The collaboration connection was rejected. Check that the frontend and collaboration server use the same local development token.
        </div>
      ) : connectionStatus === "disconnected" ? (
        <div className="border-b border-border bg-surface-subtle px-4 py-3 text-sm text-text-secondary">
          The collaboration server is unavailable. Start it in a separate terminal to continue editing.
        </div>
      ) : null}

      <EditorToolbar editor={editor} disabled={!readyToEdit} />

      <div className={`${styles.editorSurface} bg-surface`}>
        <div className={styles.editorContent}>
          <EditorContent editor={editor} />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-surface-subtle/60 px-4 py-2.5 text-[11px] text-text-muted">
        <span>Rich text · Shared document</span>
        <span>{!readyToEdit ? "Waiting for the shared document to synchronize" : syncStatus === "synced" ? "All changes are synchronized" : "Saving your latest changes…"}</span>
      </div>
    </div>
  );
}

function EditorToolbar({ editor, disabled }: { editor: NonNullable<ReturnType<typeof useEditor>>; disabled: boolean }) {
  const controls: Array<{ label: string; icon: LucideIcon; active?: boolean; run: () => void }> = [
    { label: "Bold", icon: Bold, active: editor.isActive("bold"), run: () => { editor.chain().focus().toggleBold().run(); } },
    { label: "Italic", icon: Italic, active: editor.isActive("italic"), run: () => { editor.chain().focus().toggleItalic().run(); } },
    { label: "Heading 1", icon: Heading1, active: editor.isActive("heading", { level: 1 }), run: () => { editor.chain().focus().toggleHeading({ level: 1 }).run(); } },
    { label: "Heading 2", icon: Heading2, active: editor.isActive("heading", { level: 2 }), run: () => { editor.chain().focus().toggleHeading({ level: 2 }).run(); } },
    { label: "Bulleted list", icon: List, active: editor.isActive("bulletList"), run: () => { editor.chain().focus().toggleBulletList().run(); } },
    { label: "Numbered list", icon: ListOrdered, active: editor.isActive("orderedList"), run: () => { editor.chain().focus().toggleOrderedList().run(); } },
    { label: "Quote", icon: Quote, active: editor.isActive("blockquote"), run: () => { editor.chain().focus().toggleBlockquote().run(); } },
    { label: "Code block", icon: Code2, active: editor.isActive("codeBlock"), run: () => { editor.chain().focus().toggleCodeBlock().run(); } },
    { label: "Divider", icon: Minus, run: () => { editor.chain().focus().setHorizontalRule().run(); } },
    { label: "Undo", icon: Undo2, run: () => { editor.chain().focus().undo().run(); } },
    { label: "Redo", icon: Redo2, run: () => { editor.chain().focus().redo().run(); } },
  ];

  return (
    <div className="flex min-w-0 items-center gap-1 overflow-x-auto border-b border-border bg-surface px-3 py-2 sm:px-4" role="toolbar" aria-label="Document formatting">
      {controls.map(({ label, icon: Icon, active, run }) => (
        <button
          key={label}
          type="button"
          title={label}
          aria-label={label}
          aria-pressed={active ?? false}
          disabled={disabled}
          onClick={run}
          className={`flex size-8 shrink-0 items-center justify-center rounded-control transition disabled:cursor-not-allowed disabled:opacity-40 ${active ? "bg-primary-subtle text-primary" : "text-text-secondary hover:bg-surface-subtle hover:text-text-primary"}`}
        >
          <Icon size={16} strokeWidth={1.9} />
        </button>
      ))}
      <span className="ml-auto hidden shrink-0 pl-2 text-[11px] text-text-muted sm:block">Formatting</span>
    </div>
  );
}

export function buildCollaborationDocumentName(workspaceSlug: string, projectId: string, documentId: string) {
  return `syncspace:${workspaceSlug}:project:${projectId}:document:${documentId}`;
}
