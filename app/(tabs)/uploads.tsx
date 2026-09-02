import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import { Text, View } from "react-native";
import { AppShell } from "../../components/AppShell";
import { EmptyState } from "../../components/EmptyState";
import { FieldInput, FormSection } from "../../components/FormSection";
import { PrimaryActionButton } from "../../components/PrimaryActionButton";
import { ScreenHeader } from "../../components/ScreenHeader";
import { SegmentedChoice } from "../../components/SegmentedChoice";
import { UploadQueueItem } from "../../components/UploadQueueItem";
import { isUploadTypeSupported, listDroneSensors, pickDroneFiles } from "../../services/uploads.service";
import { useFieldApp } from "../../state/FieldAppContext";
import { colors, radius, sharedStyles, spacing, getMatchingBorder } from "../../theme/theme";
import type { QualityStatus, UploadDataType } from "../../types/domain";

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

export default function UploadsScreen() {
  const {
    missions,
    flights,
    uploads,
    addUpload,
    removeUpload,
    selectedMissionId,
  } = useFieldApp();
  const [missionId, setMissionId] = useState(selectedMissionId);
  const [flightSessionId, setFlightSessionId] = useState(
    flights.find((flight) => flight.missionId === selectedMissionId)?.id ??
      flights[0]?.id ??
      ""
  );
  const [dataType, setDataType] = useState<UploadDataType>("rgb_image");
  const [qualityStatus, setQualityStatus] =
    useState<QualityStatus>("pending");
  const [notes, setNotes] = useState("");
  const [sensors, setSensors] = useState<{ sensor_id: string; sensor_name: string }[]>([]);
  const [sensorId, setSensorId] = useState("");

  const selectedFlight = flights.find((flight) => flight.id === flightSessionId);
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

  const addPickedFiles = async () => {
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
        fileSize: asset.size
          ? `${(asset.size / 1024 / 1024).toFixed(1)} MB`
          : "Size unknown",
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

      <FormSection title="Import metadata">
        <Text style={sharedStyles.label}>Mission</Text>
        <SegmentedChoice
          value={missionId}
          onChange={setMissionId}
          options={missions.map((mission) => ({
            label: mission.code,
            value: mission.id,
          }))}
        />
        <Text style={sharedStyles.label}>Flight session</Text>
        <SegmentedChoice
          value={flightSessionId}
          onChange={setFlightSessionId}
          options={flights.map((flight) => ({
            label: flight.code,
            value: flight.id,
          }))}
        />
        <Text style={sharedStyles.label}>Data type</Text>
        <SegmentedChoice
          value={dataType}
          onChange={setDataType}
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
        <View
          style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.xs }}
        >
          <PrimaryActionButton
            label="Pick Files"
            icon="folder-open-outline"
            onPress={addPickedFiles}
            disabled={needsSensor && !sensorId}
          />
        </View>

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
              upload={upload}
              onRemove={() => removeUpload(upload.id)}
            />
          ))
        )}
      </View>
    </AppShell>
  );
}
