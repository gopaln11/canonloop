import { requireIdentity, type VerifiedIdentity } from "../cursor/identity";

export async function requireViewer(request: Request): Promise<VerifiedIdentity | Response> {
  return requireIdentity(request);
}

export function ownerFor(identity: VerifiedIdentity): string {
  return `${identity.stage === "preview" ? "preview:" : ""}${identity.sub}`;
}
