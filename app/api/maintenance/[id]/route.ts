import { updateMaintenanceStatus } from "../../../../lib/fleet-service";
import { apiResponse, parseBody } from "../../../../lib/http";
import { maintenanceUpdateSchema } from "../../../../lib/validation";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const parsed = await parseBody(request, maintenanceUpdateSchema);
  if (!parsed.ok) return parsed.response;
  const { id } = await context.params;
  return apiResponse(() => updateMaintenanceStatus(id, parsed.data.status));
}
