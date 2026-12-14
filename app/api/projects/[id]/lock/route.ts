import { parseLock } from "../../../../../agents/validate";
import { fail, json, readJson, refuseCrossSite } from "../../../../../lib/http";
import { BenchError, lockProject } from "../../../../../lib/projects";
import { ownerFor, requireViewer } from "../../../../../lib/viewer";

const ID = /^[a-z0-9-]{6,80}$/;

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const refused = refuseCrossSite(request);
  if (refused) return refused;
  const identity = await requireViewer(request);
  if (identity instanceof Response) return identity;
  const { id } = await context.params;
  if (!ID.test(id)) return fail(404, "That cut is not on the bench.");
  const parsed = parseLock(await readJson(request));
  if (!parsed.ok) return fail(400, parsed.error);
  try {
    const project = await lockProject(
      ownerFor(identity),
      id,
      parsed.section,
      parsed.locked,
      new Date().toISOString(),
    );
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
  } catch (error) {
    if (error instanceof BenchError) return fail(400, error.message);
    return fail(500, "The lock could not be saved.");
  }
}
