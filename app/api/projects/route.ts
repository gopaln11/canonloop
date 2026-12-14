import { parseCreate } from "../../../agents/validate";
import { fail, json, readJson, refuseCrossSite } from "../../../lib/http";
import { BenchError, createProject, listProjects } from "../../../lib/projects";
import { ownerFor, requireViewer } from "../../../lib/viewer";

export async function GET(request: Request) {
  const identity = await requireViewer(request);
  if (identity instanceof Response) return identity;
  try {
    const projects = await listProjects(ownerFor(identity));
    return json({ projects });
  } catch {
    return fail(500, "The bench could not be opened.");
  }
}

export async function POST(request: Request) {
  const refused = refuseCrossSite(request);
  if (refused) return refused;
  const identity = await requireViewer(request);
  if (identity instanceof Response) return identity;
  const parsed = parseCreate(await readJson(request));
  if (!parsed.ok) return fail(400, parsed.error);
  try {
    const project = await createProject(ownerFor(identity), parsed.value, new Date().toISOString());
    return json({ project: present(project) }, 201);
  } catch (error) {
    if (error instanceof BenchError) return fail(400, error.message);
    return fail(500, "The cut could not be opened.");
  }
}

function present(project: Awaited<ReturnType<typeof createProject>>) {
  return {
    id: project.id,
    title: project.title,
    house: project.house,
    canWrite: project.canWrite,
    historical: project.historical,
    revisions: project.revisions,
    spec: project.spec,
    updatedAt: project.updatedAt,
  };
}
