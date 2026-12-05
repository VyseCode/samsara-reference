import { updateVehicleState } from "../../../../lib/fleet-service";
import { apiResponse, parseBody } from "../../../../lib/http";
import { vehicleStateSchema } from "../../../../lib/validation";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const parsed = await parseBody(request, vehicleStateSchema);
  if (!parsed.ok) return parsed.response;
  const { id } = await context.params;
  return apiResponse(() => updateVehicleState(id, parsed.data.state));
}
