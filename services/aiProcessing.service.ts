import * as Crypto from "expo-crypto";
import { getProcessingJob, createProcessingJob, retryProcessingJob, type AiCapability, type ProcessingJobDetailWire, type ProcessingJobStatus } from "../src/api/endpoints/processingJobs";

export class AiProcessingError extends Error {
  constructor(message: string, readonly jobId: string) { super(message); }
}

export async function processMedia(input: { missionId: string; flightSessionId: string; mediaId: string; capability: AiCapability }, onStatus?: (status: ProcessingJobStatus) => void): Promise<ProcessingJobDetailWire> {
  const requestKey = `mobile-ai-${Crypto.randomUUID()}`;
  const queued = await createProcessingJob(input, requestKey);
  onStatus?.("queued");
  let detail = await getProcessingJob(queued.processing_job_id);
  let delay = 1000;
  for (let attempt = 0; attempt < 120 && (detail.job.job_status === "queued" || detail.job.job_status === "running"); attempt += 1) {
    onStatus?.(detail.job.job_status);
    await new Promise((resolve) => setTimeout(resolve, delay));
    detail = await getProcessingJob(queued.processing_job_id);
    delay = Math.min(10000, Math.round(delay * 1.25));
  }
  onStatus?.(detail.job.job_status);
  if (detail.job.job_status === "failed") throw new AiProcessingError(detail.job.error_message ?? "AI processing failed.", queued.processing_job_id);
  if (detail.job.job_status !== "completed") throw new Error("AI processing did not complete before the mobile polling window expired.");
  return detail;
}

export async function retryMedia(jobId: string, onStatus?: (status: ProcessingJobStatus) => void): Promise<ProcessingJobDetailWire> {
  const retry = await retryProcessingJob(jobId, `mobile-ai-retry-${Crypto.randomUUID()}`);
  onStatus?.("queued");
  let detail = await getProcessingJob(retry.processing_job_id);
  let delay = 1000;
  for (let attempt = 0; attempt < 120 && (detail.job.job_status === "queued" || detail.job.job_status === "running"); attempt += 1) {
    onStatus?.(detail.job.job_status);
    await new Promise((resolve) => setTimeout(resolve, delay));
    detail = await getProcessingJob(retry.processing_job_id);
    delay = Math.min(10000, Math.round(delay * 1.25));
  }
  onStatus?.(detail.job.job_status);
  if (detail.job.job_status === "failed") throw new AiProcessingError(detail.job.error_message ?? "AI retry failed.", retry.processing_job_id);
  if (detail.job.job_status !== "completed") throw new Error("AI retry did not complete before the mobile polling window expired.");
  return detail;
}
