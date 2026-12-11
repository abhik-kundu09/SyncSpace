-- One-time import ledger for migrating browser-local project/task data to PostgreSQL.
-- This migration is additive and does not modify or delete existing workspace data.

CREATE TABLE "workspace_data_migrations" (
    "id" TEXT NOT NULL,
    "workspaceId" TEXT NOT NULL,
    "sourceKey" VARCHAR(64) NOT NULL,
    "importedById" TEXT NOT NULL,
    "projectsImported" INTEGER NOT NULL DEFAULT 0,
    "tasksImported" INTEGER NOT NULL DEFAULT 0,
    "unassignedTasks" INTEGER NOT NULL DEFAULT 0,
    "importedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "workspace_data_migrations_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "workspace_data_migrations_workspaceId_sourceKey_key"
    ON "workspace_data_migrations"("workspaceId", "sourceKey");

CREATE INDEX "workspace_data_migrations_importedById_importedAt_idx"
    ON "workspace_data_migrations"("importedById", "importedAt");

ALTER TABLE "workspace_data_migrations"
    ADD CONSTRAINT "workspace_data_migrations_workspaceId_fkey"
    FOREIGN KEY ("workspaceId") REFERENCES "workspaces"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "workspace_data_migrations"
    ADD CONSTRAINT "workspace_data_migrations_importedById_fkey"
    FOREIGN KEY ("importedById") REFERENCES "users"("id")
    ON DELETE RESTRICT ON UPDATE CASCADE;
