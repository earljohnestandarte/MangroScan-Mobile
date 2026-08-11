export function sanitizeFileName(name: string): string {
  const sanitized = name
    .normalize("NFKD")
    .replace(/[^\w.-]+/g, "_")
    .replace(/_+/g, "_")
    .replace(/^[_\.]+|[_\.]+$/g, "");
  return sanitized || "field-media";
}

export function buildStoragePath(input: {
  organization: string;
  missionId: string;
  flightSessionId: string;
  userId: string;
  localId: string;
  fileName: string;
}): string {
  return [
    sanitizeFileName(input.organization).toLowerCase(),
    input.missionId,
    input.flightSessionId,
    input.userId,
    input.localId,
    sanitizeFileName(input.fileName),
  ].join("/");
}
