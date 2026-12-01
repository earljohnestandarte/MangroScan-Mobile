import * as FileSystem from "expo-file-system/legacy";
import { Platform } from "react-native";

import { NetworkError } from "./ApiError";
import { resolveApiBaseUrl } from "./client";

export function normalizeUploadUrl(uploadUrl: string): string {
  try {
    const parsedUpload = new URL(uploadUrl);
    if (parsedUpload.hostname === "localhost" || parsedUpload.hostname === "127.0.0.1") {
      const apiBase = resolveApiBaseUrl();
      const parsedApi = new URL(apiBase);
      parsedUpload.protocol = parsedApi.protocol;
      parsedUpload.hostname = parsedApi.hostname;
      parsedUpload.port = parsedApi.port;
      return parsedUpload.toString();
    }
  } catch {
    // If URL parsing fails, return uploadUrl as-is
  }
  return uploadUrl;
}

export async function getLocalFileSize(localUri: string, fallbackSize?: number): Promise<number> {
  if (typeof fallbackSize === "number" && fallbackSize > 0) {
    return fallbackSize;
  }
  try {
    const info = await FileSystem.getInfoAsync(localUri);
    if (info.exists && typeof info.size === "number") {
      return info.size;
    }
  } catch {
    // FileSystem getInfoAsync not supported or failed
  }
  try {
    const { File } = await import("expo-file-system");
    return new File(localUri).size ?? 0;
  } catch {
    return 0;
  }
}

export type UploadProgressCallback = (percent: number) => void;

export async function putFileToUploadUrl(
  localUri: string,
  uploadUrl: string,
  mimeType: string,
  onProgress?: UploadProgressCallback
): Promise<void> {
  const targetUrl = normalizeUploadUrl(uploadUrl);

  if (Platform.OS !== "web") {
    let lastReportedPercent = -1;
    const uploadTask = FileSystem.createUploadTask(
      targetUrl,
      localUri,
      {
        httpMethod: "PUT",
        uploadType: FileSystem.FileSystemUploadType.BINARY_CONTENT,
        headers: {
          "Content-Type": mimeType,
        },
      },
      (data) => {
        if (onProgress && data.totalBytesExpectedToSend > 0) {
          const percent = Math.min(
            99,
            Math.max(0, Math.round((data.totalBytesSent / data.totalBytesExpectedToSend) * 100))
          );
          if (percent !== lastReportedPercent) {
            lastReportedPercent = percent;
            onProgress(percent);
          }
        }
      }
    );

    let result: FileSystem.FileSystemUploadResult | undefined | null;
    try {
      result = await uploadTask.uploadAsync();
    } catch {
      throw new NetworkError();
    }

    if (!result) {
      throw new Error("File upload was cancelled or could not be completed.");
    }
    if (result.status < 200 || result.status >= 300) {
      throw new Error(`File upload failed with status ${result.status}${result.body ? `: ${result.body}` : ""}`);
    }
    onProgress?.(100);
    return;
  }

  // Web fallback using XMLHttpRequest with progress tracking
  await new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", targetUrl);
    xhr.setRequestHeader("Content-Type", mimeType);

    if (xhr.upload && onProgress) {
      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable && event.total > 0) {
          const percent = Math.min(
            99,
            Math.max(0, Math.round((event.loaded / event.total) * 100))
          );
          onProgress(percent);
        }
      };
    }

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        onProgress?.(100);
        resolve();
      } else {
        reject(new Error(`File upload failed with status ${xhr.status}: ${xhr.responseText}`));
      }
    };

    xhr.onerror = () => {
      reject(new NetworkError());
    };

    xhr.ontimeout = () => {
      reject(new Error("Upload request timed out"));
    };

    fetch(localUri)
      .then((res) => res.blob())
      .then((blob) => xhr.send(blob))
      .catch((err) => reject(err));
  });
}
