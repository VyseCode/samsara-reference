import { listVehicles } from "../../../lib/fleet-service";
import { apiResponse, parseQuery } from "../../../lib/http";
import { vehicleQuerySchema } from "../../../lib/validation";

export async function GET(request: Request) {
  const parsed = parseQuery(
    new URL(request.url).searchParams,
    vehicleQuerySchema,
  );
  if (!parsed.ok) return parsed.response;
  return apiResponse(() => listVehicles(parsed.data));
}
