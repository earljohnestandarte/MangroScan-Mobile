import * as Crypto from "expo-crypto";
import { Directory, File, Paths } from "expo-file-system";
import { sanitizeFileName } from "./storagePath";

export { buildStoragePath, sanitizeFileName } from "./storagePath";

const HASH_LIMIT_BYTES = 20 * 1024 * 1024;

function toHex(bytes: ArrayBuffer): string {
  return Array.from(new Uint8Array(bytes))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

export async function persistPickedFile(input: {
  sourceUri: string;
  userId: string;
  localId: string;
  fileName: string;
}): Promise<{ uri: string; size: number; checksumSha256?: string }> {
  const directory = new Directory(
    Paths.document,
    "mangroscan-media",
    input.userId,
    input.localId
  );
  directory.create({ intermediates: true, idempotent: true });
  const source = new File(input.sourceUri);
  if (!source.exists) throw new Error("The selected file is no longer accessible.");
  const destination = new File(directory, sanitizeFileName(input.fileName));
  if (!destination.exists) source.copy(destination);
  const size = destination.size ?? 0;
  const checksumSha256 = size > 0 && size <= HASH_LIMIT_BYTES
    ? toHex(await Crypto.digest(Crypto.CryptoDigestAlgorithm.SHA256, await destination.bytes()))
    : undefined;
  return { uri: destination.uri, size, checksumSha256 };
}

export function deletePersistentFile(uri: string): void {
  const file = new File(uri);
  if (file.exists) file.delete();
}

export function assertPersistentFile(uri: string): File {
  const file = new File(uri);
  if (!file.exists) throw new Error("The local media file is missing. Re-import it and retry.");
  return file;
}
