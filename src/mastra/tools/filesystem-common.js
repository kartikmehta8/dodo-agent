import { mkdir } from "node:fs/promises";
import path from "node:path";

const DEFAULT_STORAGE_ROOT = "storage";

/** Return the configured storage root inside the current workspace. */
export function getStorageRoot() {
  return path.resolve(process.cwd(), process.env.FILESYSTEM_ROOT || DEFAULT_STORAGE_ROOT);
}

/** Convert a user path into an absolute path under the configured storage root. */
export function resolveStoragePath(relativePath = ".") {
  const storageRoot = getStorageRoot();
  const candidatePath = path.resolve(storageRoot, relativePath);

  if (candidatePath !== storageRoot && !candidatePath.startsWith(`${storageRoot}${path.sep}`)) {
    throw new Error("Path must stay inside the configured storage directory.");
  }

  return candidatePath;
}

/** Convert an absolute storage path back to a relative path for responses. */
export function toStorageRelativePath(absolutePath) {
  return path.relative(getStorageRoot(), absolutePath) || ".";
}

/** Ensure the parent directory exists before writing a file. */
export async function ensureParentDirectory(absolutePath) {
  await mkdir(path.dirname(absolutePath), { recursive: true });
}

/** Escape a single CSV cell. */
function escapeCsvValue(value) {
  const text = value == null ? "" : String(value);
  return /[",\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

/** Convert a list of records into CSV text. */
export function convertRowsToCsv(rows, headers) {
  const safeRows = Array.isArray(rows) ? rows : [];
  const csvHeaders =
    headers && headers.length > 0
      ? headers
      : Array.from(
          safeRows.reduce((keys, row) => {
            Object.keys(row || {}).forEach((key) => keys.add(key));
            return keys;
          }, new Set())
        );

  const lines = [
    csvHeaders.map(escapeCsvValue).join(","),
    ...safeRows.map((row) => csvHeaders.map((header) => escapeCsvValue(row?.[header])).join(",")),
  ];

  return lines.join("\n");
}
