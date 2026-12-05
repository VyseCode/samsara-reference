import { updateEventStatus } from "../../../../lib/fleet-service";
import { apiResponse, parseBody } from "../../../../lib/http";
import { eventActionSchema } from "../../../../lib/validation";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const parsed = await parseBody(request, eventActionSchema);
  if (!parsed.ok) return parsed.response;
  const { id } = await context.params;
  return apiResponse(() => updateEventStatus(id, parsed.data.status));
}
