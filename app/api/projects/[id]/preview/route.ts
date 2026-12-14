import { readFile } from "node:fs/promises";
import { fail } from "../../../../../lib/http";
import { scratchVideo } from "../../../../../lib/preview";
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
  if (project.spec.video?.engine !== "kling") {
    return fail(400, "Send the accepted page on before a picture can be played.");
  }
  try {
    const file = await scratchVideo(project.spec);
    const bytes = new Uint8Array(await readFile(file));
    const download = new URL(request.url).searchParams.get("download") === "1";
    return new Response(bytes, {
      headers: {
        "content-type": "video/mp4",
        "content-disposition": `${download ? "attachment" : "inline"}; filename="scratch.mp4"`,
        "cache-control": "private, no-store",
        "x-content-type-options": "nosniff",
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "The picture could not be built.";
    return fail(500, message);
  }
}
