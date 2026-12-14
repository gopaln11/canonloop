import { fail } from "../../../../../lib/http";
import { readProject } from "../../../../../lib/projects";
import { ownerFor, requireViewer } from "../../../../../lib/viewer";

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
  const project = await readProject(ownerFor(identity), id, revision);
  if (!project) return fail(404, "That cut is not on the bench.");
  const kling = project.spec.video?.engine === "kling";
  return new Response(project.compositionHtml, {
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "content-disposition": `attachment; filename="${kling ? "kling-brief.txt" : "index.html"}"`,
      "cache-control": "private, no-store",
      "x-content-type-options": "nosniff",
    },
  });
}
