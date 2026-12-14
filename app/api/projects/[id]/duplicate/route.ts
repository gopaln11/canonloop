import { fail, json, refuseCrossSite } from "../../../../../lib/http";
import { BenchError, duplicateProject } from "../../../../../lib/projects";
import { ownerFor, requireViewer } from "../../../../../lib/viewer";

const ID = /^[a-z0-9-]{6,80}$/;

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const refused = refuseCrossSite(request);
  if (refused) return refused;
  const identity = await requireViewer(request);
  if (identity instanceof Response) return identity;
  const { id } = await context.params;
  if (!ID.test(id)) return fail(404, "That cut is not on the bench.");
  try {
    const project = await duplicateProject(ownerFor(identity), id, new Date().toISOString());
    return json({ id: project.id }, 201);
  } catch (error) {
    if (error instanceof BenchError) return fail(400, error.message);
    return fail(500, "The cut could not be duplicated.");
  }
}
