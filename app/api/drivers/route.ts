import { listDrivers } from "../../../lib/fleet-service";
import { apiResponse, parseQuery } from "../../../lib/http";
import { driverQuerySchema } from "../../../lib/validation";

export async function GET(request: Request) {
  const parsed = parseQuery(
    new URL(request.url).searchParams,
    driverQuerySchema,
  );
  if (!parsed.ok) return parsed.response;
  return apiResponse(() => listDrivers(parsed.data.search));
}
