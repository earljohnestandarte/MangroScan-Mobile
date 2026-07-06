import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Text, View } from "react-native";
import { AppShell } from "../../components/AppShell";
import { FieldInput, FormSection } from "../../components/FormSection";
import { PrimaryActionButton } from "../../components/PrimaryActionButton";
import { ScreenHeader } from "../../components/ScreenHeader";
import { SegmentedChoice } from "../../components/SegmentedChoice";
import { UploadQueueItem } from "../../components/UploadQueueItem";
import { pickDroneFiles } from "../../services/uploads.service";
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
  const [manualFileName, setManualFileName] = useState(
    "New Drone Dataset.zip"
  );

  const addPickedFiles = async () => {
    const result = await pickDroneFiles();
    if (result.canceled) return;
    result.assets.forEach((asset) => {
      addUpload({
        id: `upl-local-${Date.now()}-${asset.name}`,
        missionId,
        flightSessionId,
        dataType,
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

  const simulateImport = () => {
    addUpload({
      id: `upl-local-${Date.now()}`,
      missionId,
      flightSessionId,
      dataType,
      fileName: manualFileName,
      fileSize:
        dataType === "lidar_point_cloud" ? "4.8 GB" : "512 MB",
      mimeType: "prototype/local-file",
      localUri: `file:///mangroscan/imports/${manualFileName.replaceAll(" ", "_")}`,
      qualityStatus,
      notes,
      progress: 0,
      syncStatus: "pending_sync",
      createdAt: new Date().toLocaleString(),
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
        <FieldInput
          label="Prototype file name"
          value={manualFileName}
          onChangeText={setManualFileName}
        />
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
          />
          <PrimaryActionButton
            label="Simulate Import"
            variant="secondary"
            icon="download-outline"
            onPress={simulateImport}
          />
        </View>

        {/* Info banner */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: spacing.xs,
            backgroundColor: colors.blueSoft,
            borderRadius: radius.md,
            borderWidth: 1,
            borderColor: getMatchingBorder(colors.blueSoft),
            padding: spacing.sm,
          }}
        >
          <Ionicons
            name="information-circle-outline"
            size={16}
            color={colors.blue}
          />
          <Text
            style={{
              color: colors.blue,
              fontSize: 13,
              fontWeight: "500",
              lineHeight: 18,
              flex: 1,
            }}
          >
            Large-file uploads are queued and resume when Sync Center detects a
            usable connection.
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
        {uploads.map((upload) => (
          <UploadQueueItem
            key={upload.id}
            upload={upload}
            onRemove={() => removeUpload(upload.id)}
          />
        ))}
      </View>
    </AppShell>
  );
}
