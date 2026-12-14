import { fail, json } from "../../../lib/http";
import { requireViewer } from "../../../lib/viewer";

export async function GET(request: Request) {
  const identity = await requireViewer(request);
  if (identity instanceof Response) return identity;
  return json({
    name: identity.name,
    kind: identity.kind,
    simulated: identity.simulated,
  });
}

export function POST() {
  return fail(405, "Use GET.");
}
