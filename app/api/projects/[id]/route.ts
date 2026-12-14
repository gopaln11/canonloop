import { fail, json, refuseCrossSite } from "../../../../lib/http";
import { BenchError, deleteProject, readProject } from "../../../../lib/projects";
import { ownerFor, requireViewer } from "../../../../lib/viewer";

const ID = /^[a-z0-9-]{6,80}$/;

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  const identity = await requireViewer(request);
  if (identity instanceof Response) return identity;
  const { id } = await context.params;
  if (!ID.test(id)) return fail(404, "That cut is not on the bench.");
  const rev = new URL(request.url).searchParams.get("rev");
  const revision = rev === null ? undefined : Number(rev);
  if (revision !== undefined && (!Number.isInteger(revision) || revision < 1)) {
    return fail(400, "That revision is not on the spec.");
  }
  try {
    const project = await readProject(ownerFor(identity), id, revision);
    if (!project) return fail(404, "That cut is not on the bench.");
    return json({
      id: project.id,
      title: project.title,
      house: project.house,
      canWrite: project.canWrite,
      historical: project.historical,
      revisions: project.revisions,
      spec: project.spec,
      updatedAt: project.updatedAt,
    });
  } catch {
    return fail(500, "The cut could not be opened.");
  }
}

export async function DELETE(request: Request, context: { params: Promise<{ id: string }> }) {
  const refused = refuseCrossSite(request);
  if (refused) return refused;
  const identity = await requireViewer(request);
  if (identity instanceof Response) return identity;
  const { id } = await context.params;
  if (!ID.test(id)) return fail(404, "That cut is not on the bench.");
  try {
    const removed = await deleteProject(ownerFor(identity), id);
    if (!removed) return fail(404, "That cut is not yours to remove.");
    return json({ ok: true });
  } catch (error) {
    if (error instanceof BenchError) return fail(400, error.message);
    return fail(500, "The cut could not be removed.");
  }
}
