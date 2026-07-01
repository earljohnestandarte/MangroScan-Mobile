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
import { colors, sharedStyles, spacing } from "../../theme/theme";
import type { QualityStatus, UploadDataType } from "../../types/domain";

const dataTypes: UploadDataType[] = ["rgb_image", "video", "lidar_point_cloud", "depth_map", "gps_log", "imu_log", "photogrammetry_product", "field_photo", "supporting_document"];

export default function UploadsScreen() {
  const { missions, flights, uploads, addUpload, removeUpload, selectedMissionId } = useFieldApp();
  const [missionId, setMissionId] = useState(selectedMissionId);
  const [flightSessionId, setFlightSessionId] = useState(flights.find((flight) => flight.missionId === selectedMissionId)?.id ?? flights[0]?.id ?? "");
  const [dataType, setDataType] = useState<UploadDataType>("rgb_image");
  const [qualityStatus, setQualityStatus] = useState<QualityStatus>("pending");
  const [notes, setNotes] = useState("");
  const [manualFileName, setManualFileName] = useState("New Drone Dataset.zip");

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
        fileSize: asset.size ? `${(asset.size / 1024 / 1024).toFixed(1)} MB` : "Size unknown",
        mimeType: asset.mimeType ?? "application/octet-stream",
        localUri: asset.uri,
        qualityStatus,
        notes,
        progress: 0,
        syncStatus: "pending_sync",
        createdAt: new Date().toLocaleString()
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
      fileSize: dataType === "lidar_point_cloud" ? "4.8 GB" : "512 MB",
      mimeType: "prototype/local-file",
      localUri: `file:///mangroscan/imports/${manualFileName.replaceAll(" ", "_")}`,
      qualityStatus,
      notes,
      progress: 0,
      syncStatus: "pending_sync",
      createdAt: new Date().toLocaleString()
    });
  };

  return (
    <AppShell>
      <ScreenHeader title="Recorded Data Import" subtitle="Import drone files from the iPad Files app, store metadata locally, and keep large uploads in an offline queue until connection is usable." />

      <FormSection title="Import metadata">
        <Text style={sharedStyles.label}>Mission</Text>
        <SegmentedChoice value={missionId} onChange={setMissionId} options={missions.map((mission) => ({ label: mission.code, value: mission.id }))} />
        <Text style={sharedStyles.label}>Flight session</Text>
        <SegmentedChoice value={flightSessionId} onChange={setFlightSessionId} options={flights.map((flight) => ({ label: flight.code, value: flight.id }))} />
        <Text style={sharedStyles.label}>Data type</Text>
        <SegmentedChoice value={dataType} onChange={setDataType} options={dataTypes.map((type) => ({ label: type.replaceAll("_", " "), value: type }))} />
        <Text style={sharedStyles.label}>Quality status</Text>
        <SegmentedChoice
          value={qualityStatus}
          onChange={setQualityStatus}
          options={[
            { label: "Pending", value: "pending" },
            { label: "Acceptable", value: "acceptable" },
            { label: "Needs recapture", value: "needs_recapture" },
            { label: "Rejected", value: "rejected" }
          ]}
        />
        <FieldInput label="Prototype file name" value={manualFileName} onChangeText={setManualFileName} />
        <FieldInput label="Notes" value={notes} onChangeText={setNotes} multiline placeholder="Add capture notes, geotag context, or file warnings." />
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.sm }}>
          <PrimaryActionButton label="Pick Files from iPad" onPress={addPickedFiles} />
          <PrimaryActionButton label="Simulate Offline Import" variant="secondary" onPress={simulateImport} />
        </View>
        <Text style={{ color: colors.muted, lineHeight: 20 }}>Large-file warning: full upload is queued and will resume when Sync Center detects a usable connection.</Text>
      </FormSection>

      <View style={{ gap: spacing.md }}>
        <Text style={{ color: colors.ink, fontSize: 20, fontWeight: "900" }}>Local upload queue</Text>
        {uploads.map((upload) => <UploadQueueItem key={upload.id} upload={upload} onRemove={() => removeUpload(upload.id)} />)}
      </View>
    </AppShell>
  );
}
