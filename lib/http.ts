export function json(data: unknown, status = 200): Response {
  return Response.json(data, {
    status,
    headers: { "cache-control": "private, no-store" },
  });
}

export function fail(status: number, error: string): Response {
  return json({ error }, status);
}

export function refuseCrossSite(request: Request): Response | null {
  const site = request.headers.get("sec-fetch-site");
  if (site !== null) {
    if (site !== "same-origin" && site !== "none") {
      return fail(403, "This request was refused.");
    }
    return null;
  }
  const origin = request.headers.get("origin");
  if (origin === null || origin === "null") return fail(403, "This request was refused.");
  return null;
}

export async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    return null;
  }
}
