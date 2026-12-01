import type { ChecklistRecord, ChecklistStatus, FlightSession } from "../../types/domain";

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
  isFlightStarted: boolean; // status === "flying" || "completed"
  hasPostFlightChecklist: boolean;
  postFlightChecklistStatus?: ChecklistStatus;
  isFlightCompleted: boolean; // status === "completed"
  canStartFlight: boolean; // hasPreFlightChecklist && status === "planned"
  canDoPostFlightChecklist: boolean; // status === "flying" || "completed"
  canCompleteFlight: boolean; // status === "flying" && hasPostFlightChecklist
  canUploadFiles: boolean; // hasPostFlightChecklist
  steps: FlightStageStep[];
  instruction: string;
  blockReason?: string;
}

/**
 * Calculates the strict 5-stage sequential lifecycle state for a given flight session:
 * Stage 1: Pre-flight Checklist
 * Stage 2: Start Flight
 * Stage 3: Post-flight Checklist
 * Stage 4: Complete Flight
 * Stage 5: Upload Files
 */
export function getFlightLifecycle(
  flight: FlightSession,
  checklists: ChecklistRecord[]
): FlightLifecycleInfo {
  const flightChecklists = checklists.filter((c) => c.flightSessionId === flight.id);

  const preChecklist = flightChecklists.find((c) => c.type === "pre-flight");
  const postChecklist = flightChecklists.find((c) => c.type === "post-flight");

  const hasPreFlightChecklist = !!preChecklist && preChecklist.overallStatus !== "failed";
  const hasPostFlightChecklist = !!postChecklist && postChecklist.overallStatus !== "failed";

  const isFlying = flight.status === "flying";
  const isCompleted = flight.status === "completed";

  let stage: FlightStage = 1;

  if (isCompleted) {
    stage = 5;
  } else if (isFlying) {
    if (!hasPostFlightChecklist) {
      stage = 3;
    } else {
      stage = 4;
    }
  } else if (!hasPreFlightChecklist) {
    stage = 1;
  } else {
    stage = 2;
  }

  const canStartFlight = hasPreFlightChecklist && flight.status === "planned";
  const canDoPostFlightChecklist = isFlying || isCompleted;
  const canCompleteFlight = isFlying && hasPostFlightChecklist;
  const canUploadFiles = hasPostFlightChecklist;

  let stageName = "Stage 1: Pre-flight Checklist";
  let statusBadgeLabel = "Stage 1: Pre-flight";
  let instruction = "In order to start this mission, you must complete the pre-flight checklist.";
  let blockReason: string | undefined = "In order to start this mission, you must complete the pre-flight checklist.";

  if (stage === 1) {
    stageName = "Stage 1: Pre-flight Checklist";
    statusBadgeLabel = "Stage 1: Pre-flight";
    instruction = "In order to start this mission, you must complete the pre-flight checklist.";
    blockReason = "In order to start this mission, you must complete the pre-flight checklist.";
  } else if (stage === 2) {
    stageName = "Stage 2: Start Flight";
    statusBadgeLabel = "Stage 2: Ready to Start";
    instruction = "Pre-flight checklist completed. Flight is cleared for takeoff.";
    blockReason = undefined;
  } else if (stage === 3) {
    stageName = "Stage 3: Post-flight Checklist";
    statusBadgeLabel = "Stage 3: Post-flight Needed";
    instruction = "Sortie in flight. In order to complete this flight or upload files, you must perform the post-flight checklist first.";
    blockReason = "In order to complete this flight or upload files, you must perform the post-flight checklist first.";
  } else if (stage === 4) {
    stageName = "Stage 4: Complete Flight";
    statusBadgeLabel = "Stage 4: Ready to Complete";
    instruction = "Post-flight inspection verified. Flight is ready to be marked as completed.";
    blockReason = undefined;
  } else if (stage === 5) {
    stageName = "Stage 5: Upload Files";
    statusBadgeLabel = "Stage 5: Upload Ready";
    instruction = "Flight completed. You can now import drone files and .SRT telemetry.";
    blockReason = undefined;
  }

  const steps: FlightStageStep[] = [
    {
      stage: 1,
      label: "1. Pre-flight",
      isCurrent: stage === 1,
      isCompleted: hasPreFlightChecklist,
      isLocked: false,
    },
    {
      stage: 2,
      label: "2. Start",
      isCurrent: stage === 2,
      isCompleted: isFlying || isCompleted,
      isLocked: !hasPreFlightChecklist,
    },
    {
      stage: 3,
      label: "3. Post-flight",
      isCurrent: stage === 3,
      isCompleted: hasPostFlightChecklist,
      isLocked: !isFlying && !isCompleted,
    },
    {
      stage: 4,
      label: "4. Complete",
      isCurrent: stage === 4,
      isCompleted: isCompleted,
      isLocked: !hasPostFlightChecklist || (!isFlying && !isCompleted),
    },
    {
      stage: 5,
      label: "5. Upload",
      isCurrent: stage === 5,
      isCompleted: isCompleted && hasPostFlightChecklist,
      isLocked: !hasPostFlightChecklist,
    },
  ];

  return {
    stage,
    stageName,
    statusBadgeLabel,
    hasPreFlightChecklist,
    preFlightChecklistStatus: preChecklist?.overallStatus,
    isFlightStarted: isFlying || isCompleted,
    hasPostFlightChecklist,
    postFlightChecklistStatus: postChecklist?.overallStatus,
    isFlightCompleted: isCompleted,
    canStartFlight,
    canDoPostFlightChecklist,
    canCompleteFlight,
    canUploadFiles,
    steps,
    instruction,
    blockReason,
  };
}
