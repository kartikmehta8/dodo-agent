import { createTool } from "@mastra/core/tools";
import { stat, writeFile } from "node:fs/promises";
import { z } from "zod";
import {
  convertRowsToCsv,
  ensureParentDirectory,
  getStorageRoot,
  resolveStoragePath,
  toStorageRelativePath,
} from "./filesystem-common.js";

/** Write arbitrary structured data to a JSON file under the storage root. */
export const writeJsonFileTool = createTool({
  id: "write-json-file",
  description: "Save structured data to a JSON file inside the local storage workspace.",
  inputSchema: z.object({
    path: z.string().min(1),
    data: z.any(),
    pretty: z.boolean().default(true),
  }),
  outputSchema: z.object({
    storageRoot: z.string(),
    path: z.string(),
    written: z.boolean(),
    sizeBytes: z.number(),
  }),
  execute: async (inputData) => {
    const absolutePath = resolveStoragePath(inputData.path);
    const spacing = inputData.pretty ? 2 : 0;
    await ensureParentDirectory(absolutePath);
    await writeFile(absolutePath, JSON.stringify(inputData.data, null, spacing), "utf8");
    const fileStats = await stat(absolutePath);
    return {
      storageRoot: getStorageRoot(),
      path: toStorageRelativePath(absolutePath),
      written: true,
      sizeBytes: fileStats.size,
    };
  },
});

/** Write tabular data to a CSV file under the storage root. */
export const writeCsvFileTool = createTool({
  id: "write-csv-file",
  description: "Save tabular rows to a CSV file inside the local storage workspace.",
  inputSchema: z.object({
    path: z.string().min(1),
    rows: z.array(z.record(z.any())),
    headers: z.array(z.string()).optional(),
  }),
  outputSchema: z.object({
    storageRoot: z.string(),
    path: z.string(),
    written: z.boolean(),
    rowCount: z.number(),
    sizeBytes: z.number(),
  }),
  execute: async (inputData) => {
    const absolutePath = resolveStoragePath(inputData.path);
    const csv = convertRowsToCsv(inputData.rows, inputData.headers);
    await ensureParentDirectory(absolutePath);
    await writeFile(absolutePath, csv, "utf8");
    const fileStats = await stat(absolutePath);
    return {
      storageRoot: getStorageRoot(),
      path: toStorageRelativePath(absolutePath),
      written: true,
      rowCount: inputData.rows.length,
      sizeBytes: fileStats.size,
    };
  },
});
