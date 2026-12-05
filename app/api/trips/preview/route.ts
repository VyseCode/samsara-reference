import { getRoutePreview } from "../../../../lib/fleet-service";
import { apiResponse, parseBody } from "../../../../lib/http";
import { routePreviewSchema } from "../../../../lib/validation";

export async function POST(request: Request) {
  const parsed = await parseBody(request, routePreviewSchema);
  if (!parsed.ok) return parsed.response;
  return apiResponse(
    () => getRoutePreview(parsed.data.routeFixtureId, parsed.data.vehicleId),
  );
}
