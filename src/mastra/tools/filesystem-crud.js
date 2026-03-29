import { createTool } from "@mastra/core/tools";
import { mkdir, readdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { z } from "zod";
import {
  ensureParentDirectory,
  getStorageRoot,
  resolveStoragePath,
  toStorageRelativePath,
} from "./filesystem-common.js";

/** Create a directory under the storage root. */
export const createDirectoryTool = createTool({
  id: "create-directory",
  description: "Create a directory inside the local storage workspace.",
  inputSchema: z.object({
    path: z.string().min(1),
  }),
  outputSchema: z.object({
    storageRoot: z.string(),
    path: z.string(),
    created: z.boolean(),
  }),
  execute: async (inputData) => {
    const absolutePath = resolveStoragePath(inputData.path);
    await mkdir(absolutePath, { recursive: true });
    return {
      storageRoot: getStorageRoot(),
      path: toStorageRelativePath(absolutePath),
      created: true,
    };
  },
});

/** List files and directories inside the storage root. */
export const listFilesystemEntriesTool = createTool({
  id: "list-filesystem-entries",
  description: "List files and folders inside the local storage workspace.",
  inputSchema: z.object({
    path: z.string().default("."),
  }),
  outputSchema: z.object({
    storageRoot: z.string(),
    path: z.string(),
    items: z.array(
      z.object({
        path: z.string(),
        type: z.enum(["file", "directory"]),
        sizeBytes: z.number(),
        updatedAt: z.string(),
      })
    ),
  }),
  execute: async (inputData) => {
    const absolutePath = resolveStoragePath(inputData.path);
    const entries = await readdir(absolutePath, { withFileTypes: true });
    const items = await Promise.all(
      entries.map(async (entry) => {
        const entryPath = path.join(absolutePath, entry.name);
        const entryStats = await stat(entryPath);
        return {
          path: toStorageRelativePath(entryPath),
          type: entry.isDirectory() ? "directory" : "file",
          sizeBytes: entryStats.size,
          updatedAt: entryStats.mtime.toISOString(),
        };
      })
    );

    return { storageRoot: getStorageRoot(), path: toStorageRelativePath(absolutePath), items };
  },
});

/** Read a text file from the storage root. */
export const readFilesystemFileTool = createTool({
  id: "read-filesystem-file",
  description: "Read a UTF-8 text file from the local storage workspace.",
  inputSchema: z.object({
    path: z.string().min(1),
  }),
  outputSchema: z.object({
    storageRoot: z.string(),
    path: z.string(),
    content: z.string(),
    sizeBytes: z.number(),
  }),
  execute: async (inputData) => {
    const absolutePath = resolveStoragePath(inputData.path);
    const [content, fileStats] = await Promise.all([
      readFile(absolutePath, "utf8"),
      stat(absolutePath),
    ]);
    return {
      storageRoot: getStorageRoot(),
      path: toStorageRelativePath(absolutePath),
      content,
      sizeBytes: fileStats.size,
    };
  },
});

/** Create or replace a UTF-8 text file under the storage root. */
export const writeTextFileTool = createTool({
  id: "write-text-file",
  description: "Create or update a UTF-8 text file inside the local storage workspace.",
  inputSchema: z.object({
    path: z.string().min(1),
    content: z.string(),
  }),
  outputSchema: z.object({
    storageRoot: z.string(),
    path: z.string(),
    written: z.boolean(),
    sizeBytes: z.number(),
  }),
  execute: async (inputData) => {
    const absolutePath = resolveStoragePath(inputData.path);
    await ensureParentDirectory(absolutePath);
    await writeFile(absolutePath, inputData.content, "utf8");
    const fileStats = await stat(absolutePath);
    return {
      storageRoot: getStorageRoot(),
      path: toStorageRelativePath(absolutePath),
      written: true,
      sizeBytes: fileStats.size,
    };
  },
});

/** Delete a file or folder inside the storage root. */
export const deleteFilesystemEntryTool = createTool({
  id: "delete-filesystem-entry",
  description: "Delete a file or folder inside the local storage workspace.",
  inputSchema: z.object({
    path: z.string().min(1),
    recursive: z.boolean().default(false),
  }),
  outputSchema: z.object({
    storageRoot: z.string(),
    path: z.string(),
    deleted: z.boolean(),
  }),
  execute: async (inputData) => {
    const absolutePath = resolveStoragePath(inputData.path);
    await rm(absolutePath, { recursive: inputData.recursive, force: false });
    return {
      storageRoot: getStorageRoot(),
      path: toStorageRelativePath(absolutePath),
      deleted: true,
    };
  },
});
