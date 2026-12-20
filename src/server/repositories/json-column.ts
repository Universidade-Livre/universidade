import "server-only";

import { z } from "zod";

const decodeRawJsonValue = (value: unknown, columnName: string): unknown => {
  if (typeof value !== "string") {
    return value;
  }

  try {
    return JSON.parse(value) as unknown;
  } catch (cause) {
    throw new Error(
      `Invalid JSON string returned for SQL column "${columnName}"`,
      { cause },
    );
  }
};

/**
 * Parses and validates a JSON column returned by `db.raw.sql` (`pg/json@1`).
 * Accepts either already-decoded JS values (standard `pg` behavior) or raw JSON strings.
 */
export const parseJsonColumn = <TSchema extends z.ZodType>(
  value: unknown,
  schema: TSchema,
  columnName: string,
): z.infer<TSchema> => {
  const decoded = decodeRawJsonValue(value, columnName);
  const parsed = schema.safeParse(decoded);
  if (!parsed.success) {
    throw new Error(
      `Invalid payload shape for JSON column "${columnName}": ${z.prettifyError(parsed.error)}`,
      { cause: parsed.error },
    );
  }

  return parsed.data;
};

/**
 * Parses and validates a JSON array aggregate column (`json_agg(...)`) returned by `db.raw.sql`.
 * Treats `null`/`undefined` as an empty array for resilience against uncoalesced aggregates.
 */
export const parseJsonArrayColumn = <TItemSchema extends z.ZodType>(
  value: unknown,
  itemSchema: TItemSchema,
  columnName: string,
): Array<z.infer<TItemSchema>> => {
  if (value === null || value === undefined) {
    return [];
  }

  return parseJsonColumn(value, z.array(itemSchema), columnName);
};
