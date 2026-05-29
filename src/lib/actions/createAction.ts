/**
 * Action Creator Utility
 * Provides a type-safe wrapper for creating validated actions with Zod schemas
 */

import { z } from "zod";
import type { ServerActionResponse } from "@/shared/lib/validation/schemas";

/**
 * Action result type returned by all actions
 */
export interface ActionResult<TOutput = unknown> {
  data?: ServerActionResponse<TOutput>;
  serverError?: string;
  validationErrors?: Record<string, string[]>;
}

/**
 * Creates a type-safe action with Zod validation
 * @param schema - Zod schema for input validation
 * @param handler - Async handler function that processes validated data
 * @returns Wrapped action function with validation
 *
 * @example
 * ```ts
 * const myAction = createAction(
 *   z.object({ name: z.string() }),
 *   async (data) => ({ success: true, data: data.name })
 * );
 * ```
 */
export function createAction<TInput extends z.ZodTypeAny, TOutput = unknown>(
  schema: TInput,
  handler: (data: z.infer<TInput>) => Promise<ServerActionResponse<TOutput>>,
): (input: z.infer<TInput>) => Promise<ActionResult<TOutput>> {
  return async (input: z.infer<TInput>): Promise<ActionResult<TOutput>> => {
    try {
      // Validate input against schema
      const validatedData = schema.parse(input);
      const result = await handler(validatedData);
      return { data: result };
    } catch (error) {
      // Handle Zod validation errors
      if (error instanceof z.ZodError) {
        const validationErrors: Record<string, string[]> = {};
        error.errors.forEach((err) => {
          const path = err.path.join(".");
          if (!validationErrors[path]) {
            validationErrors[path] = [];
          }
          validationErrors[path].push(err.message);
        });
        return { validationErrors };
      }

      // Handle other errors
      return {
        serverError: error instanceof Error ? error.message : "Unknown error",
      };
    }
  };
}
