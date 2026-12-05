import { getAnalytics } from "../../../lib/fleet-service";
import { apiResponse, parseQuery } from "../../../lib/http";
import { analyticsQuerySchema } from "../../../lib/validation";

export async function GET(request: Request) {
  const parsed = parseQuery(
    new URL(request.url).searchParams,
    analyticsQuerySchema,
  );
  if (!parsed.ok) return parsed.response;
  return apiResponse(() => getAnalytics(parsed.data.range));
}
