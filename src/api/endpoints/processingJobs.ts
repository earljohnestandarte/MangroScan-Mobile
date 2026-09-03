import { apiRequest } from "../client";

export type AiCapability = "detection.image" | "detection.video" | "classification.image" | "classification.video" | "analysis.image" | "analysis.video";
export type ProcessingJobStatus = "queued" | "running" | "completed" | "failed" | "cancelled";

export interface ProcessingJobResourceWire {
  processing_job_id: string;
  mission_id: string;
  flight_session_id: string | null;
  job_type: "detection" | "classification" | "full_pipeline";
  job_status: ProcessingJobStatus;
  input_summary: Record<string, unknown> | null;
  output_summary: Record<string, unknown> | null;
  started_at: string | null;
  completed_at: string | null;
  error_message: string | null;
}

export interface ProcessingJobDetailWire {
  job: ProcessingJobResourceWire;
  model_runs: Record<string, unknown>[];
  output_summary: Record<string, unknown> | null;
}

function jobType(capability: AiCapability): "detection" | "classification" | "full_pipeline" {
  if (capability.startsWith("detection.")) return "detection";
  if (capability.startsWith("classification.")) return "classification";
  return "full_pipeline";
}

export function createProcessingJob(input: { missionId: string; flightSessionId: string; mediaId: string; capability: AiCapability }, idempotencyKey: string) {
  return apiRequest<{ processing_job_id: string; job_status: "queued" }>("/processing-jobs", {
    method: "POST",
    idempotencyKey,
    body: {
      mission_id: input.missionId,
      flight_session_id: input.flightSessionId,
      media_ids: [input.mediaId],
      job_type: jobType(input.capability),
      parameters: { capability: input.capability, media_type: input.capability.endsWith(".video") ? "video" : "image" },
    },
  });
}

export function getProcessingJob(jobId: string) {
  return apiRequest<ProcessingJobDetailWire>(`/processing-jobs/${jobId}`);
}

export function retryProcessingJob(jobId: string, idempotencyKey: string) {
  return apiRequest<ProcessingJobResourceWire>(`/processing-jobs/${jobId}/retry`, { method: "POST", idempotencyKey });
}
