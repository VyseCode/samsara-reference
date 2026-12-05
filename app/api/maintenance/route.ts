import { createMaintenance, listMaintenance } from "../../../lib/fleet-service";
import { apiResponse, parseBody } from "../../../lib/http";
import { maintenanceCreateSchema } from "../../../lib/validation";

export async function GET() {
  return apiResponse(listMaintenance);
}

export async function POST(request: Request) {
  const parsed = await parseBody(request, maintenanceCreateSchema);
  if (!parsed.ok) return parsed.response;
  return apiResponse(() => createMaintenance(parsed.data), 201);
}
