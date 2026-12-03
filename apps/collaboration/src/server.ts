import "dotenv/config";

import { createHash, randomUUID } from "node:crypto";
import { mkdir, readFile, rename, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { Server } from "@hocuspocus/server";
import { Doc, encodeStateAsUpdate } from "yjs";

type CollaborationContext = {
  mode: "local-development";
};

const host = process.env.HOST?.trim() || "127.0.0.1";
const port = Number(process.env.PORT || "1234");
const sharedToken = process.env.SYNCSPACE_COLLAB_TOKEN;
const dataDirectory = path.resolve(process.cwd(), process.env.DATA_DIR || "./data");

const documentNamePattern = /^syncspace:[a-z0-9][a-z0-9-]{0,62}:project:[a-zA-Z0-9_-]{1,80}:document:[a-zA-Z0-9_-]{1,80}$/;
const pendingWrites = new Map<string, Promise<void>>();

if (!sharedToken || sharedToken.length < 16) {
  throw new Error("SYNCSPACE_COLLAB_TOKEN must be set to a development token with at least 16 characters.");
}

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error(`Invalid collaboration server port: ${process.env.PORT}`);
}

function documentFilePath(documentName: string) {
  // Hash room names so user-controlled route segments never become filesystem paths.
  const digest = createHash("sha256").update(documentName, "utf8").digest("hex");
  return path.join(dataDirectory, `${digest}.yjs`);
}

async function loadDocument(documentName: string) {
  const filePath = documentFilePath(documentName);
  try {
    const storedUpdate = await readFile(filePath);
    return new Uint8Array(storedUpdate);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return new Doc();
    }
    throw error;
  }
}

async function storeDocument(documentName: string, update: Uint8Array) {
  const targetPath = documentFilePath(documentName);
  const previousWrite = pendingWrites.get(documentName) ?? Promise.resolve();

  const currentWrite = previousWrite.catch(() => undefined).then(async () => {
    await mkdir(dataDirectory, { recursive: true });
    const temporaryPath = `${targetPath}.${process.pid}.${randomUUID()}.tmp`;

    try {
      await writeFile(temporaryPath, update);
      await rename(temporaryPath, targetPath);
    } catch (error) {
      await unlink(temporaryPath).catch(() => undefined);
      throw error;
    }
  });

  pendingWrites.set(documentName, currentWrite);
  try {
    await currentWrite;
  } finally {
    if (pendingWrites.get(documentName) === currentWrite) {
      pendingWrites.delete(documentName);
    }
  }
}

const server = new Server<CollaborationContext>({
  name: "syncspace-local-collaboration",
  address: host,
  port,
  quiet: true,
  timeout: 60_000,
  debounce: 1_500,
  maxDebounce: 5_000,
  websocketOptions: {
    maxPayload: 2 * 1024 * 1024,
  },
  async onAuthenticate({ documentName, token }) {
    if (token !== sharedToken) {
      throw new Error("Invalid local development token.");
    }

    if (!documentNamePattern.test(documentName)) {
      throw new Error("Invalid SyncSpace document room name.");
    }

    return { mode: "local-development" };
  },
  async onLoadDocument({ documentName }) {
    return loadDocument(documentName);
  },
  async onStoreDocument({ documentName, document }) {
    // Persist the Yjs binary update, not JSON/HTML, so CRDT synchronization remains valid.
    const update = encodeStateAsUpdate(document);
    await storeDocument(documentName, update);
  },
  async onListen({ port: listeningPort }) {
    await mkdir(dataDirectory, { recursive: true });
    console.info(`SyncSpace collaboration server listening on ws://${host}:${listeningPort}`);
    console.info(`Yjs document data directory: ${dataDirectory}`);
    console.info("Local development mode only — authentication is not connected to workspace membership yet.");
  },
});

try {
  await server.listen();
} catch (error) {
  console.error("Could not start the SyncSpace collaboration server.", error);
  process.exit(1);
}

let shuttingDown = false;
async function shutdown(signal: string) {
  if (shuttingDown) return;
  shuttingDown = true;
  console.info(`\nReceived ${signal}; flushing pending document writes...`);
  try {
    await server.destroy();
    await Promise.all([...pendingWrites.values()]);
    console.info("Collaboration server stopped cleanly.");
    process.exit(0);
  } catch (error) {
    console.error("Collaboration server shutdown failed.", error);
    process.exit(1);
  }
}

process.once("SIGINT", () => { void shutdown("SIGINT"); });
process.once("SIGTERM", () => { void shutdown("SIGTERM"); });
