import { File } from "expo-file-system";
import { fetch as expoFetch } from "expo/fetch";

import { NetworkError } from "./ApiError";

export function getLocalFileSize(localUri: string): number {
  return new File(localUri).size ?? 0;
}

export async function putFileToUploadUrl(localUri: string, uploadUrl: string, mimeType: string): Promise<void> {
  const file = new File(localUri);
  let response: Response;
  try {
    response = await expoFetch(uploadUrl, {
      method: "PUT",
      body: file,
      headers: { "Content-Type": mimeType },
    });
  } catch {
    throw new NetworkError();
  }
  if (!response.ok) {
    throw new Error(`File upload failed with status ${response.status}`);
  }
}
