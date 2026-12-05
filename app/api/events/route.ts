import { listEvents } from "../../../lib/fleet-service";
import { apiResponse, parseQuery } from "../../../lib/http";
import { eventQuerySchema } from "../../../lib/validation";

export async function GET(request: Request) {
  const parsed = parseQuery(
    new URL(request.url).searchParams,
    eventQuerySchema,
  );
  if (!parsed.ok) return parsed.response;
  return apiResponse(() => listEvents(parsed.data.status));
}
