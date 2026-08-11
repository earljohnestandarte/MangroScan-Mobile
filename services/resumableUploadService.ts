import { Upload } from "tus-js-client";
import { mobileConfig } from "../config/env";
import { assertPersistentFile } from "./fileStorageService";
import { uploadFingerprint } from "./domainPolicies";

const CHUNK_SIZE = 6 * 1024 * 1024;

export async function uploadResumable(input: {
  uri: string;
  fileName: string;
  mimeType: string;
  storagePath: string;
  accessToken: string;
  onProgress?: (percent: number) => void;
}): Promise<void> {
  if (!mobileConfig.supabaseUrl) throw new Error("Supabase is not configured.");
  const file = assertPersistentFile(input.uri);
  await new Promise<void>((resolve, reject) => {
    const upload = new Upload(file, {
      endpoint: `${mobileConfig.supabaseUrl}/storage/v1/upload/resumable`,
      retryDelays: [0, 1000, 3000, 5000, 10000],
      fingerprint: async () => uploadFingerprint(input.storagePath),
      headers: {
        authorization: `Bearer ${input.accessToken}`,
        "x-upsert": "true",
      },
      uploadSize: file.size ?? undefined,
      chunkSize: CHUNK_SIZE,
      metadata: {
        bucketName: "media-assets",
        objectName: input.storagePath,
        contentType: input.mimeType,
        cacheControl: "3600",
      },
      removeFingerprintOnSuccess: true,
      storeFingerprintForResuming: true,
      onProgress: (uploaded, total) => {
        input.onProgress?.(total > 0 ? Math.round((uploaded / total) * 100) : 0);
      },
      onError: reject,
      onSuccess: () => resolve(),
    });
    void upload.findPreviousUploads()
      .then((previous) => {
        if (previous[0]) upload.resumeFromPreviousUpload(previous[0]);
        upload.start();
      })
      .catch(() => upload.start());
  });
}
