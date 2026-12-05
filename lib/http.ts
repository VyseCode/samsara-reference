import { z, ZodError } from "zod";
import { AppError } from "./errors";

type Parsed<T> = { ok: true; data: T } | { ok: false; response: Response };

export async function apiResponse<T>(
  action: () => Promise<T>,
  status = 200,
): Promise<Response> {
  try {
    return Response.json(await action(), { status });
  } catch (error) {
    if (error instanceof AppError) {
      return Response.json({ error: error.message }, { status: error.status });
    }

    if (error instanceof ZodError) {
      return Response.json(
        { error: "Validation failed.", issues: error.issues },
        { status: 400 },
      );
    }

    console.error("Fleet API request failed:", error);
    return Response.json(
      { error: "Fleet service is unavailable. Check the local MongoDB connection." },
      { status: 503 },
    );
  }
}

export async function parseBody<T extends z.ZodType>(
  request: Request,
  schema: T,
): Promise<Parsed<z.infer<T>>> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return {
      ok: false,
      response: Response.json({ error: "Request body must be valid JSON." }, { status: 400 }),
    };
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return {
      ok: false,
      response: Response.json(
        { error: "Validation failed.", issues: parsed.error.issues },
        { status: 400 },
      ),
    };
  }

  return { ok: true, data: parsed.data };
}

export function parseQuery<T extends z.ZodType>(
  params: URLSearchParams,
  schema: T,
): Parsed<z.infer<T>> {
  const parsed = schema.safeParse(Object.fromEntries(params.entries()));
  if (!parsed.success) {
    return {
      ok: false,
      response: Response.json(
        { error: "Validation failed.", issues: parsed.error.issues },
        { status: 400 },
      ),
    };
  }
  return { ok: true, data: parsed.data };
}
