import type { ChecklistRecord, ChecklistStatus, ChecklistType, FlightSession } from "../../types/domain";

export type FlightStage = 1 | 2 | 3 | 4 | 5;

export interface FlightStageStep {
  stage: FlightStage;
  label: string;
  isCurrent: boolean;
  isCompleted: boolean;
  isLocked: boolean;
}

export interface FlightLifecycleInfo {
  stage: FlightStage;
  stageName: string;
  statusBadgeLabel: string;
  hasPreFlightChecklist: boolean;
  preFlightChecklistStatus?: ChecklistStatus;
  isFlightStarted: boolean;
  hasPostFlightChecklist: boolean;
  postFlightChecklistStatus?: ChecklistStatus;
  isFlightCompleted: boolean;
  canStartFlight: boolean;
  canDoPostFlightChecklist: boolean;
  canCompleteFlight: boolean;
  canUploadFiles: boolean;
  steps: FlightStageStep[];
  instruction: string;
  blockReason?: string;
}

export function latestChecklist(checklists: ChecklistRecord[], flightId: string, type: ChecklistType): ChecklistRecord | undefined {
  return checklists.filter((record) => record.flightSessionId === flightId && record.type === type)
    .sort((a, b) => Date.parse(b.checkedAt) - Date.parse(a.checkedAt))[0];
}

export function getFlightLifecycle(flight: FlightSession, checklists: ChecklistRecord[]): FlightLifecycleInfo {
  const pre = latestChecklist(checklists, flight.id, "pre-flight");
  const post = latestChecklist(checklists, flight.id, "post-flight");
  const hasPreFlightChecklist = pre?.overallStatus === "passed" && pre.syncStatus !== "failed" && pre.syncStatus !== "conflict";
  const hasPostFlightChecklist = Boolean(post && post.syncStatus !== "failed" && post.syncStatus !== "conflict");
  const flying = flight.status === "flying";
  const completed = flight.status === "completed";
  const ended = completed || flight.status === "aborted" || flight.status === "failed";
  const canStartFlight = flight.status === "planned" && hasPreFlightChecklist;
  const canUploadFiles = completed && hasPostFlightChecklist;
  const stage: FlightStage = canUploadFiles ? 5 : ended ? 4 : flying ? 3 : canStartFlight ? 2 : 1;
  const names = ["Pre-flight checklist", "Record flight start", "Record flight completion", "Post-flight checklist", "Upload captures"];
  const instructions = [
    "Submit a passed pre-flight checklist before recording takeoff.",
    "Record takeoff when the flight starts.",
    "Record completion after landing. You can then submit the post-flight checklist.",
    hasPostFlightChecklist ? "The post-flight checklist is recorded." : "Record the post-flight checklist after the flight ends.",
    "Choose captured files to submit for processing.",
  ];
  const done = [hasPreFlightChecklist, Boolean(flight.startedAt) || flying || completed, ended, hasPostFlightChecklist, false];
  const unlocked = [true, hasPreFlightChecklist, flying || ended, ended, canUploadFiles];
  const steps = names.map((label, index): FlightStageStep => ({
    stage: (index + 1) as FlightStage, label, isCurrent: index + 1 === stage,
    isCompleted: done[index], isLocked: !unlocked[index],
  }));
  return {
    stage, stageName: names[stage - 1], statusBadgeLabel: names[stage - 1],
    hasPreFlightChecklist, preFlightChecklistStatus: pre?.overallStatus,
    isFlightStarted: flying || ended, hasPostFlightChecklist, postFlightChecklistStatus: post?.overallStatus,
    isFlightCompleted: completed, canStartFlight, canDoPostFlightChecklist: ended, canCompleteFlight: flying,
    canUploadFiles, steps, instruction: instructions[stage - 1],
    blockReason: stage === 1 || (stage === 4 && !hasPostFlightChecklist) ? instructions[stage - 1] : undefined,
  };
}
