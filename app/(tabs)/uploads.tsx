import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { Alert, Pressable, Text, View } from "react-native";
import { AppShell } from "../../components/AppShell";
import { EmptyState } from "../../components/EmptyState";
import { FieldInput, FormSection } from "../../components/FormSection";
import { FlightLifecycleIndicator } from "../../components/FlightLifecycleIndicator";
import { PrimaryActionButton } from "../../components/PrimaryActionButton";
import { ScreenHeader } from "../../components/ScreenHeader";
import { SegmentedChoice } from "../../components/SegmentedChoice";
import { UploadQueueItem } from "../../components/UploadQueueItem";
import {
  isUploadTypeSupported,
  listDroneSensors,
  pickDroneFiles,
  pickSrtTelemetryFile,
  pickVideoTelemetryFile,
} from "../../services/uploads.service";
import {
  isSrtFile,
  isVideoFile,
  parseSrtContent,
  readTextFile,
  stripExtension,
  type SrtParseResult,
} from "../../src/utils/srtParser";
import { AiProcessingError, processMedia, retryMedia } from "../../services/aiProcessing.service";
import type { AiCapability } from "../../src/api/endpoints/processingJobs";
import { getFlightLifecycle } from "../../src/utils/flightLifecycle";
import { useFieldApp } from "../../state/FieldAppContext";
import { useToast } from "../../state/ToastContext";
import { colors, radius, sharedStyles, spacing, getMatchingBorder } from "../../theme/theme";
import type { QualityStatus, UploadDataType, UploadRecord } from "../../types/domain";

const dataTypes: UploadDataType[] = [
  "rgb_image",
  "video",
  "lidar_point_cloud",
  "depth_map",
  "gps_log",
  "imu_log",
  "photogrammetry_product",
  "field_photo",
  "supporting_document",
];

const SENSOR_DATASET_TYPES: UploadDataType[] = ["lidar_point_cloud", "depth_map", "gps_log", "imu_log"];

function formatFileSize(bytes?: number): string {
  if (bytes === undefined || bytes === null || bytes <= 0) return "Size unknown";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

export default function UploadsScreen() {
  const {
    missions,
    flights,
    checklists,
    uploads,
    addUpload,
    removeUpload,
    retryUpload,
    selectedMissionId,
    setSelectedMissionId,
    selectedFlightId,
    setSelectedFlightId,
    setSelectedChecklistType,
    user,
  } = useFieldApp();
  const toast = useToast();
  const [missionId, setMissionId] = useState(
    selectedMissionId || missions[0]?.id || ""
  );
  const [flightSessionId, setFlightSessionId] = useState(
    selectedFlightId ||
      flights.find((flight) => flight.missionId === selectedMissionId)?.id ||
      flights[0]?.id ||
      ""
  );
  const [dataType, setDataType] = useState<UploadDataType>("rgb_image");
  const [qualityStatus, setQualityStatus] =
    useState<QualityStatus>("pending");
  const [notes, setNotes] = useState("");
  const [sensors, setSensors] = useState<{ sensor_id: string; sensor_name: string }[]>([]);
  const [sensorId, setSensorId] = useState("");
  const [processing, setProcessing] = useState<Record<string, string>>({});
  const [processingJobs, setProcessingJobs] = useState<Record<string, string>>({});

  // Staging state for companion video + .srt telemetry uploads
  const [stagedVideo, setStagedVideo] = useState<{
    name: string;
    size?: number;
    mimeType?: string;
    uri: string;
  } | null>(null);
  const [stagedSrt, setStagedSrt] = useState<{
    name: string;
    size?: number;
    uri: string;
    parseResult: SrtParseResult;
  } | null>(null);
  const [isReadingSrt, setIsReadingSrt] = useState(false);

  useEffect(() => {
    if (selectedMissionId) {
      setMissionId(selectedMissionId);
    }
  }, [selectedMissionId]);

  useEffect(() => {
    if (selectedFlightId) {
      setFlightSessionId(selectedFlightId);
    }
  }, [selectedFlightId]);

  const selectedFlight = flights.find((flight) => flight.id === flightSessionId);
  const lifecycle = selectedFlight ? getFlightLifecycle(selectedFlight, checklists) : null;
  const isUploadLocked = !lifecycle || !lifecycle.canUploadFiles;
  const needsSensor = SENSOR_DATASET_TYPES.includes(dataType);
  const supported = isUploadTypeSupported(dataType);

  useEffect(() => {
    if (!needsSensor || !selectedFlight?.droneId) {
      setSensors([]);
      setSensorId("");
      return;
    }
    let cancelled = false;
    listDroneSensors(selectedFlight.droneId)
      .then((result) => {
        if (cancelled) return;
        setSensors(result);
        setSensorId(result[0]?.sensor_id ?? "");
      })
      .catch(() => {
        if (!cancelled) setSensors([]);
      });
    return () => {
      cancelled = true;
    };
  }, [needsSensor, selectedFlight?.droneId]);

  const processSrtAsset = async (asset: { name: string; size?: number; uri: string }) => {
    if (!isSrtFile(asset.name)) {
      Alert.alert(
        "Invalid Telemetry File",
        "Please select a valid .SRT subtitle file containing GPS coordinates for mapping."
      );
      return null;
    }

    setIsReadingSrt(true);
    try {
      const text = await readTextFile(asset.uri);
      const parsed = parseSrtContent(text);
      if (!parsed.valid) {
        Alert.alert(
          "GPS Coordinates Missing",
          parsed.error ??
            "The selected .SRT file does not contain valid GPS coordinates. Drone video mapping requires latitude and longitude coordinates for geospatial localization."
        );
        return null;
      }
      return {
        name: asset.name,
        size: asset.size,
        uri: asset.uri,
        parseResult: parsed,
      };
    } catch {
      Alert.alert("File Read Error", "Unable to read the .SRT file from device storage.");
      return null;
    } finally {
      setIsReadingSrt(false);
    }
  };

  const stageSingleVideo = async () => {
    if (isUploadLocked) {
      toast.showWarning("In order to upload files, you must perform the post-flight checklist first.");
      return;
    }
    const result = await pickVideoTelemetryFile();
    if (result.canceled || !result.assets?.[0]) return;
    const asset = result.assets[0];
    if (isSrtFile(asset.name)) {
      Alert.alert("Incorrect File Slot", "This selection is for the video file (.mp4, .mov). Please use the .SRT button to attach coordinate telemetry.");
      return;
    }
    setStagedVideo({
      name: asset.name,
      size: asset.size,
      mimeType: asset.mimeType ?? "video/mp4",
      uri: asset.uri,
    });
  };

  const stageSingleSrt = async () => {
    if (isUploadLocked) {
      toast.showWarning("In order to upload files, you must perform the post-flight checklist first.");
      return;
    }
    const result = await pickSrtTelemetryFile();
    if (result.canceled || !result.assets?.[0]) return;
    const asset = result.assets[0];
    const srtData = await processSrtAsset(asset);
    if (!srtData) return;
    setStagedSrt(srtData);
  };

  const queueStagedVideo = () => {
    if (isUploadLocked) {
      toast.showWarning("In order to upload files, you must perform the post-flight checklist first.");
      return;
    }
    if (!stagedVideo) {
      Alert.alert("Missing Video File", "Please select a drone video file first.");
      return;
    }
    if (!stagedSrt) {
      Alert.alert(
        ".SRT Telemetry Required",
        "A companion .SRT file containing GPS coordinates is required for drone video mapping. Please attach the matching .SRT file."
      );
      return;
    }

    addUpload({
      id: `upl-local-${Date.now()}-${stagedVideo.name}`,
      missionId,
      flightSessionId,
      dataType: "video",
      fileName: stagedVideo.name,
      fileSize: formatFileSize(stagedVideo.size),
      fileSizeBytes: stagedVideo.size,
      mimeType: stagedVideo.mimeType ?? "video/mp4",
      localUri: stagedVideo.uri,
      srtFileName: stagedSrt.name,
      srtFileSize: stagedSrt.size ? `${(stagedSrt.size / 1024).toFixed(1)} KB` : undefined,
      srtLocalUri: stagedSrt.uri,
      telemetryCoordinates: stagedSrt.parseResult.centerCoordinates
        ? {
            ...stagedSrt.parseResult.centerCoordinates,
            pointsCount: stagedSrt.parseResult.pointsCount,
          }
        : undefined,
      qualityStatus,
      notes,
      progress: 0,
      syncStatus: "pending_sync",
      createdAt: new Date().toLocaleString(),
    });

    const queuedVideoName = stagedVideo.name;
    const queuedSrtSummary = stagedSrt.parseResult.summary;
    setStagedVideo(null);
    setStagedSrt(null);
    Alert.alert(
      "Video Queued for Mapping",
      `'${queuedVideoName}' was queued with ${queuedSrtSummary}.`
    );
  };

  const addPickedFiles = async () => {
    if (isUploadLocked) {
      toast.showWarning("In order to upload files, you must perform the post-flight checklist first.");
      return;
    }
    if (dataType === "video") {
      const result = await pickDroneFiles();
      if (result.canceled || !result.assets?.length) return;

      const videos = result.assets.filter((a) => isVideoFile(a.name, a.mimeType));
      const srts = result.assets.filter((a) => isSrtFile(a.name, a.mimeType));

      if (videos.length === 0 && srts.length === 0) {
        Alert.alert(
          "No Video or .SRT Files",
          "Please select a video file (.mp4, .mov) and its companion .SRT telemetry file."
        );
        return;
      }

      // Case: Video picked, but .SRT was not picked in the multi-select
      if (videos.length === 1 && srts.length === 0) {
        const video = videos[0];
        Alert.alert(
          ".SRT Telemetry Required",
          `Video '${video.name}' requires a companion .SRT file containing GPS coordinates for spatial mapping.\n\nWould you like to select the .SRT file now?`,
          [
            { text: "Cancel", style: "cancel" },
            {
              text: "Select .SRT File",
              onPress: async () => {
                const srtResult = await pickSrtTelemetryFile();
                if (srtResult.canceled || !srtResult.assets?.[0]) return;
                const srtData = await processSrtAsset(srtResult.assets[0]);
                if (!srtData) return;

                addUpload({
                  id: `upl-local-${Date.now()}-${video.name}`,
                  missionId,
                  flightSessionId,
                  dataType: "video",
                  fileName: video.name,
                  fileSize: formatFileSize(video.size),
                  fileSizeBytes: video.size,
                  mimeType: video.mimeType ?? "video/mp4",
                  localUri: video.uri,
                  srtFileName: srtData.name,
                  srtFileSize: srtData.size
                    ? `${(srtData.size / 1024).toFixed(1)} KB`
                    : undefined,
                  srtLocalUri: srtData.uri,
                  telemetryCoordinates: srtData.parseResult.centerCoordinates
                    ? {
                        ...srtData.parseResult.centerCoordinates,
                        pointsCount: srtData.parseResult.pointsCount,
                      }
                    : undefined,
                  qualityStatus,
                  notes,
                  progress: 0,
                  syncStatus: "pending_sync",
                  createdAt: new Date().toLocaleString(),
                });
                Alert.alert(
                  "Video Queued for Mapping",
                  `'${video.name}' attached with ${srtData.parseResult.summary}.`
                );
              },
            },
          ]
        );
        return;
      }

      if (videos.length === 0 && srts.length > 0) {
        Alert.alert(
          "Video File Required",
          "You selected a .SRT telemetry file. Please also select the matching drone video file (.mp4, .mov)."
        );
        return;
      }

      // Multiple videos or matched videos & srts
      let queuedCount = 0;
      const unpaired: string[] = [];

      for (const video of videos) {
        let matchingSrtAsset = srts.find(
          (s) => stripExtension(s.name).toLowerCase() === stripExtension(video.name).toLowerCase()
        );
        if (!matchingSrtAsset && videos.length === 1 && srts.length === 1) {
          matchingSrtAsset = srts[0];
        }

        if (!matchingSrtAsset) {
          unpaired.push(video.name);
          continue;
        }

        const srtData = await processSrtAsset(matchingSrtAsset);
        if (!srtData) continue;

        addUpload({
          id: `upl-local-${Date.now()}-${video.name}`,
          missionId,
          flightSessionId,
          dataType: "video",
          fileName: video.name,
          fileSize: formatFileSize(video.size),
          fileSizeBytes: video.size,
          mimeType: video.mimeType ?? "video/mp4",
          localUri: video.uri,
          srtFileName: srtData.name,
          srtFileSize: srtData.size
            ? `${(srtData.size / 1024).toFixed(1)} KB`
            : undefined,
          srtLocalUri: srtData.uri,
          telemetryCoordinates: srtData.parseResult.centerCoordinates
            ? {
                ...srtData.parseResult.centerCoordinates,
                pointsCount: srtData.parseResult.pointsCount,
              }
            : undefined,
          qualityStatus,
          notes,
          progress: 0,
          syncStatus: "pending_sync",
          createdAt: new Date().toLocaleString(),
        });
        queuedCount++;
      }

      if (unpaired.length > 0) {
        Alert.alert(
          "Missing Companion .SRT",
          `The following video(s) could not be queued because no matching .SRT coordinate file was found:\n• ${unpaired.join(
            "\n• "
          )}\n\nEvery video requires an .SRT file for mapping.`
        );
      } else if (queuedCount > 0) {
        Alert.alert(
          "Import Successful",
          `Queued ${queuedCount} video(s) with matching .SRT coordinate telemetry for mapping.`
        );
      }
      return;
    }

    // Standard non-video file picking:
    const result = await pickDroneFiles();
    if (result.canceled) return;
    result.assets.forEach((asset) => {
      addUpload({
        id: `upl-local-${Date.now()}-${asset.name}`,
        missionId,
        flightSessionId,
        dataType,
        sensorId: needsSensor ? sensorId || undefined : undefined,
        fileName: asset.name,
        fileSize: formatFileSize(asset.size),
        fileSizeBytes: asset.size,
        mimeType: asset.mimeType ?? "application/octet-stream",
        localUri: asset.uri,
        qualityStatus,
        notes,
        progress: 0,
        syncStatus: "pending_sync",
        createdAt: new Date().toLocaleString(),
      });
    });
  };

  return (
    <AppShell>
      <ScreenHeader
        title="Recorded Data Import"
        subtitle="Import drone files, store metadata locally, and queue large uploads for sync."
      />

      {/* 5-Stage Flight Lifecycle & Post-Flight Guard Banner */}
      {isUploadLocked ? (
        <View
          style={{
            backgroundColor: colors.amberSoft,
            borderRadius: radius.md,
            borderWidth: 1,
            borderColor: getMatchingBorder(colors.amberSoft),
            padding: spacing.md,
            gap: spacing.sm,
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.xs }}>
            <Ionicons name="lock-closed" size={20} color={colors.amber} />
            <Text style={{ fontWeight: "700", color: colors.amber, fontSize: 14 }}>
              File Upload Capabilities Locked (Stage 5 of 5)
            </Text>
          </View>
          <Text style={{ color: colors.ink, fontSize: 13, lineHeight: 18 }}>
            In order to upload files, you must perform the post-flight checklist first.
          </Text>
          {lifecycle ? <FlightLifecycleIndicator lifecycle={lifecycle} /> : null}
          <View style={{ marginTop: spacing.xxs }}>
            <PrimaryActionButton
              label="Perform Post-Flight Checklist Now"
              icon="checkbox-outline"
              onPress={() => {
                if (selectedFlight) {
                  setSelectedMissionId(selectedFlight.missionId);
                  setSelectedFlightId(selectedFlight.id);
                  setSelectedChecklistType("post-flight");
                }
                router.push("/checklists");
              }}
            />
          </View>
        </View>
      ) : lifecycle ? (
        <View style={{ gap: spacing.xs }}>
          <FlightLifecycleIndicator lifecycle={lifecycle} />
        </View>
      ) : null}

      <FormSection title="Import metadata">
        <Text style={sharedStyles.label}>Mission</Text>
        <SegmentedChoice
          value={missionId}
          onChange={(id) => {
            setMissionId(id);
            setSelectedMissionId(id);
            const nextFlight = flights.find((f) => f.missionId === id)?.id ?? "";
            setFlightSessionId(nextFlight);
            setSelectedFlightId(nextFlight);
          }}
          options={missions.map((mission) => ({
            label: mission.code,
            value: mission.id,
          }))}
        />
        <Text style={sharedStyles.label}>Flight session</Text>
        <SegmentedChoice
          value={flightSessionId}
          onChange={(fId) => {
            setFlightSessionId(fId);
            setSelectedFlightId(fId);
          }}
          options={flights.map((flight) => ({
            label: flight.code,
            value: flight.id,
          }))}
        />
        <Text style={sharedStyles.label}>Data type</Text>
        <SegmentedChoice
          value={dataType}
          onChange={(newType) => {
            setDataType(newType);
            setStagedVideo(null);
            setStagedSrt(null);
          }}
          options={dataTypes.map((type) => ({
            label: type.replaceAll("_", " "),
            value: type,
          }))}
        />
        <Text style={sharedStyles.label}>Quality status</Text>
        <SegmentedChoice
          value={qualityStatus}
          onChange={setQualityStatus}
          options={[
            { label: "Pending", value: "pending" },
            { label: "Acceptable", value: "acceptable" },
            { label: "Needs recapture", value: "needs_recapture" },
            { label: "Rejected", value: "rejected" },
          ]}
        />
        {needsSensor ? (
          <>
            <Text style={sharedStyles.label}>Sensor</Text>
            <SegmentedChoice
              value={sensorId}
              onChange={setSensorId}
              options={sensors.map((sensor) => ({ label: sensor.sensor_name, value: sensor.sensor_id }))}
            />
          </>
        ) : null}
        <FieldInput
          label="Notes"
          value={notes}
          onChangeText={setNotes}
          multiline
          placeholder="Add capture notes, geotag context, or file warnings."
        />

        {/* Video Telemetry Notice Banner */}
        {dataType === "video" && (
          <View
            style={{
              flexDirection: "row",
              gap: spacing.sm,
              backgroundColor: colors.primarySoft,
              borderRadius: radius.md,
              borderWidth: 1,
              borderColor: getMatchingBorder(colors.primarySoft),
              padding: spacing.sm,
            }}
          >
            <Ionicons
              name="navigate-circle-outline"
              size={20}
              color={colors.primary}
              style={{ marginTop: 2 }}
            />
            <View style={{ flex: 1, gap: 3 }}>
              <Text
                style={{
                  color: colors.primary,
                  fontSize: 13,
                  fontWeight: "700",
                }}
              >
                Mapping Coordinates (.SRT) Required
              </Text>
              <Text
                style={{
                  color: colors.ink,
                  fontSize: 12,
                  lineHeight: 17,
                }}
              >
                Drone video mapping requires an accompanying .SRT telemetry subtitle file containing GPS coordinates [latitude, longitude, altitude]. The telemetry stream is used to locate detected trees and render the flight path on the map.
              </Text>
            </View>
          </View>
        )}

        {/* Action Pickers */}
        {dataType === "video" ? (
          <View style={{ gap: spacing.sm }}>
            {isUploadLocked ? (
              <View
                style={{
                  backgroundColor: colors.amberSoft,
                  borderRadius: radius.md,
                  borderWidth: 1,
                  borderColor: getMatchingBorder(colors.amberSoft),
                  padding: spacing.sm,
                  flexDirection: "row",
                  alignItems: "center",
                  gap: spacing.xs,
                }}
              >
                <Ionicons name="lock-closed" size={16} color={colors.amber} />
                <Text style={{ color: colors.amber, fontWeight: "600", fontSize: 13, flex: 1 }}>
                  In order to upload files, you must perform the post-flight checklist first.
                </Text>
              </View>
            ) : null}

            {/* Step-by-step Video & SRT Staging Card */}
            <View
              style={{
                backgroundColor: colors.surfaceAlt,
                borderRadius: radius.md,
                padding: spacing.sm,
                gap: spacing.sm,
                borderWidth: 1,
                borderColor: colors.lineLight,
                opacity: isUploadLocked ? 0.6 : 1,
              }}
            >
              <Text style={{ fontSize: 13, fontWeight: "700", color: colors.ink }}>
                Select Video and Companion .SRT Telemetry:
              </Text>

              {/* Step 1: Video File */}
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                  backgroundColor: colors.surface,
                  padding: spacing.xs,
                  paddingHorizontal: spacing.sm,
                  borderRadius: radius.sm,
                  borderWidth: 1,
                  borderColor: stagedVideo ? getMatchingBorder(colors.primarySoft) : colors.lineLight,
                }}
              >
                <View style={{ flex: 1, flexDirection: "row", alignItems: "center", gap: spacing.xs }}>
                  <Ionicons
                    name={stagedVideo ? "videocam" : "videocam-outline"}
                    size={18}
                    color={stagedVideo ? colors.primary : colors.muted}
                  />
                  <View style={{ flex: 1 }}>
                    <Text
                      style={{
                        fontSize: 12,
                        fontWeight: "600",
                        color: stagedVideo ? colors.ink : colors.muted,
                      }}
                      numberOfLines={1}
                    >
                      {stagedVideo ? stagedVideo.name : "1. Video File (.mp4, .mov)"}
                    </Text>
                    {stagedVideo && stagedVideo.size ? (
                      <Text style={{ fontSize: 11, color: colors.muted }}>
                        {(stagedVideo.size / 1024 / 1024).toFixed(1)} MB
                      </Text>
                    ) : null}
                  </View>
                </View>
                <Pressable
                  onPress={stageSingleVideo}
                  disabled={isUploadLocked}
                  style={{
                    paddingHorizontal: spacing.sm,
                    paddingVertical: 5,
                    backgroundColor: isUploadLocked ? colors.lineLight : stagedVideo ? colors.surfaceAlt : colors.primary,
                    borderRadius: radius.sm,
                  }}
                >
                  <Text
                    style={{
                      fontSize: 12,
                      fontWeight: "600",
                      color: isUploadLocked ? colors.subtle : stagedVideo ? colors.ink : "#FFFFFF",
                    }}
                  >
                    {isUploadLocked ? "Locked" : stagedVideo ? "Change" : "Select Video"}
                  </Text>
                </Pressable>
              </View>

              {/* Step 2: .SRT Telemetry File */}
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                  backgroundColor: colors.surface,
                  padding: spacing.xs,
                  paddingHorizontal: spacing.sm,
                  borderRadius: radius.sm,
                  borderWidth: 1,
                  borderColor: stagedSrt ? getMatchingBorder(colors.primarySoft) : colors.lineLight,
                }}
              >
                <View style={{ flex: 1, flexDirection: "row", alignItems: "center", gap: spacing.xs }}>
                  <Ionicons
                    name={stagedSrt ? "navigate" : "navigate-outline"}
                    size={18}
                    color={stagedSrt ? colors.primary : colors.amber}
                  />
                  <View style={{ flex: 1 }}>
                    <Text
                      style={{
                        fontSize: 12,
                        fontWeight: "600",
                        color: stagedSrt ? colors.ink : colors.amber,
                      }}
                      numberOfLines={1}
                    >
                      {stagedSrt ? stagedSrt.name : "2. Companion .SRT File (Required)"}
                    </Text>
                    <Text style={{ fontSize: 11, color: stagedSrt ? colors.primary : colors.muted }} numberOfLines={1}>
                      {stagedSrt
                        ? stagedSrt.parseResult.summary
                        : "Contains GPS coordinates for map reconstruction"}
                    </Text>
                  </View>
                </View>
                <Pressable
                  onPress={stageSingleSrt}
                  disabled={isUploadLocked || isReadingSrt}
                  style={{
                    paddingHorizontal: spacing.sm,
                    paddingVertical: 5,
                    backgroundColor: isUploadLocked ? colors.lineLight : stagedSrt ? colors.surfaceAlt : colors.primary,
                    borderRadius: radius.sm,
                  }}
                >
                  <Text
                    style={{
                      fontSize: 12,
                      fontWeight: "600",
                      color: isUploadLocked ? colors.subtle : stagedSrt ? colors.ink : "#FFFFFF",
                    }}
                  >
                    {isUploadLocked ? "Locked" : isReadingSrt ? "Reading..." : stagedSrt ? "Change" : "Attach .SRT"}
                  </Text>
                </Pressable>
              </View>

              {/* Queue Staged Pair Button */}
              <PrimaryActionButton
                label={isUploadLocked ? "Upload Locked (Post-Flight Required)" : "Queue Video for Mapping"}
                icon={isUploadLocked ? "lock-closed" : "checkmark-circle-outline"}
                onPress={queueStagedVideo}
                disabled={isUploadLocked || !stagedVideo || !stagedSrt}
              />
            </View>

            {/* Quick multi-picker option */}
            <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.xs }}>
              <Pressable
                onPress={addPickedFiles}
                disabled={isUploadLocked}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: spacing.xs,
                  paddingVertical: spacing.xs,
                  opacity: isUploadLocked ? 0.5 : 1,
                }}
              >
                <Ionicons
                  name={isUploadLocked ? "lock-closed" : "folder-open-outline"}
                  size={16}
                  color={isUploadLocked ? colors.muted : colors.primary}
                />
                <Text
                  style={{
                    color: isUploadLocked ? colors.muted : colors.primary,
                    fontSize: 13,
                    fontWeight: "600",
                  }}
                >
                  {isUploadLocked
                    ? "Auto-Pair Locked (Post-Flight Required)"
                    : "Or Pick Video & .SRT Together (Auto-Pair)"}
                </Text>
              </Pressable>
            </View>
          </View>
        ) : (
          <View
            style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.xs }}
          >
            <PrimaryActionButton
              label={isUploadLocked ? "Upload Locked (Post-Flight Required)" : "Pick Files"}
              icon={isUploadLocked ? "lock-closed" : "folder-open-outline"}
              onPress={addPickedFiles}
              disabled={isUploadLocked || (needsSensor && !sensorId)}
            />
          </View>
        )}

        {/* Info banner */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: spacing.xs,
            backgroundColor: supported ? colors.blueSoft : colors.amberSoft,
            borderRadius: radius.md,
            borderWidth: 1,
            borderColor: getMatchingBorder(supported ? colors.blueSoft : colors.amberSoft),
            padding: spacing.sm,
          }}
        >
          <Ionicons
            name="information-circle-outline"
            size={16}
            color={supported ? colors.blue : colors.amber}
          />
          <Text
            style={{
              color: supported ? colors.blue : colors.amber,
              fontSize: 13,
              fontWeight: "500",
              lineHeight: 18,
              flex: 1,
            }}
          >
            {supported
              ? "Large-file uploads are queued and resume when Sync Center detects a usable connection."
              : "This data type isn't supported by the backend yet — it will be stored on this device only."}
          </Text>
        </View>
      </FormSection>

      {/* Queue */}
      <View style={{ gap: spacing.sm }}>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: spacing.xs,
          }}
        >
          <Ionicons
            name="cloud-upload-outline"
            size={18}
            color={colors.ink}
          />
          <Text style={sharedStyles.sectionTitle}>Local upload queue</Text>
          <View
            style={{
              backgroundColor: colors.surfaceAlt,
              borderRadius: radius.pill,
              paddingHorizontal: spacing.xs,
              paddingVertical: 2,
            }}
          >
            <Text
              style={{
                color: colors.primary,
                fontSize: 11,
                fontWeight: "600",
              }}
            >
              {uploads.length}
            </Text>
          </View>
        </View>
        {uploads.length === 0 ? (
          <EmptyState
            icon="cloud-upload-outline"
            title="No recorded data yet"
            message="Pick files captured during a flight to queue them for upload."
          />
        ) : (
          uploads.map((upload) => (
            <UploadQueueItem
              key={upload.id}
              upload={{ ...upload, processingStatus: processing[upload.id] as UploadRecord["processingStatus"] ?? upload.processingStatus, processingError: processing[upload.id]?.startsWith("failed:") ? processing[upload.id].slice(7) : upload.processingError }}
              onRemove={() => removeUpload(upload.id)}
              onRetry={() => retryUpload(upload)}
              onProcess={user.role === "Researcher" && upload.mediaAssetId && ["rgb_image", "field_photo", "video"].includes(upload.dataType) && !["queued", "running"].includes(processing[upload.id] ?? "") ? () => {
                const capability: AiCapability = upload.dataType === "video" ? "detection.video" : "detection.image";
                setProcessing((current) => ({ ...current, [upload.id]: "queued" }));
                const existingJobId = processingJobs[upload.id];
                const request = existingJobId && processing[upload.id]?.startsWith("failed:")
                  ? retryMedia(existingJobId, (status) => setProcessing((current) => ({ ...current, [upload.id]: status })))
                  : processMedia({ missionId: upload.missionId, flightSessionId: upload.flightSessionId, mediaId: upload.mediaAssetId!, capability }, (status) => setProcessing((current) => ({ ...current, [upload.id]: status })));
                void request.then((detail) => setProcessingJobs((current) => ({ ...current, [upload.id]: detail.job.processing_job_id })))
                  .catch((error: unknown) => {
                    if (error instanceof AiProcessingError) setProcessingJobs((current) => ({ ...current, [upload.id]: error.jobId }));
                    setProcessing((current) => ({ ...current, [upload.id]: `failed: ${error instanceof Error ? error.message : "AI processing failed."}` }));
                  });
              } : undefined}
            />
          ))
        )}
      </View>
    </AppShell>
  );
}
