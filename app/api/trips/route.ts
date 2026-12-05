import { listTrips } from "../../../lib/fleet-service";
import { apiResponse, parseQuery } from "../../../lib/http";
import { tripQuerySchema } from "../../../lib/validation";

export async function GET(request: Request) {
  const parsed = parseQuery(
    new URL(request.url).searchParams,
    tripQuerySchema,
  );
  if (!parsed.ok) return parsed.response;
  return apiResponse(() => listTrips(parsed.data.vehicleId));
}
