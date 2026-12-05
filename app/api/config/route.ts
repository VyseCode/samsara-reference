import { getConfig, updateConfig } from "../../../lib/fleet-service";
import { apiResponse, parseBody } from "../../../lib/http";
import { configUpdateSchema } from "../../../lib/validation";

export async function GET() {
  return apiResponse(getConfig);
}

export async function PATCH(request: Request) {
  const parsed = await parseBody(request, configUpdateSchema);
  if (!parsed.ok) return parsed.response;
  return apiResponse(() => updateConfig(parsed.data));
}
