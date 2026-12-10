import { queryOne } from "./db";
import { PoolClient } from "pg";

/**
 * Generates a random 5-digit numeric string
 */
export function generate5DigitCode(): string {
  return Math.floor(10000 + Math.random() * 90000).toString();
}

/**
 * Generates a unique 5-digit ID for a given table
 */
export async function generateUniqueId(
  table: string,
  column: string = "id",
  client?: any,
): Promise<string> {
  let id = generate5DigitCode();
  let exists = true;

  while (exists) {
    const queryStr = `SELECT ${column} FROM ${table} WHERE ${column} = $1`;
    let row;

    if (client) {
      const res = await client.query(queryStr, [id]);
      // Handle both raw PoolClient and wrapped client from db.transaction
      row = Array.isArray(res) ? res[0] : res.rows?.[0];
    } else {
      row = await queryOne(queryStr, [id]);
    }

    if (!row) {
      exists = false;
    } else {
      id = generate5DigitCode();
    }
  }

  return id;
}

/**
 * Clean up a pasted/typed admin search term so it matches stored values.
 * Pasting from email, PDFs, spreadsheets or chat apps often brings along
 * invisible characters (zero-width spaces, BOM, soft hyphens, direction
 * marks), non-breaking spaces, tabs/newlines and wrapping quotes/brackets
 * that make an exact-looking value match nothing.
 */
export function normalizeSearch(raw: unknown): string {
  if (typeof raw !== "string") return "";
  return raw
    .normalize("NFKC")
    .replace(/[\u200B-\u200F\u202A-\u202E\u2060-\u2064\uFEFF\u00AD]/g, "")
    .replace(/[\s\u00A0\u1680\u2000-\u200A\u2028\u2029\u202F\u205F\u3000]+/g, " ")
    .trim()
    .replace(/^["'`\u201C\u201D\u2018\u2019<\[]+/, "")
    .replace(/["'`\u201C\u201D\u2018\u2019>\],;:]+$/, "")
    .trim();
}
