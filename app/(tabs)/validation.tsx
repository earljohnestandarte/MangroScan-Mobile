import * as ImagePicker from "expo-image-picker";
import { useState } from "react";
import { Text, View } from "react-native";
import { AppShell } from "../../components/AppShell";
import { FieldInput, FormSection } from "../../components/FormSection";
import { PrimaryActionButton } from "../../components/PrimaryActionButton";
import { ScreenHeader } from "../../components/ScreenHeader";
import { SegmentedChoice } from "../../components/SegmentedChoice";
import { StatusBadge } from "../../components/StatusBadge";
import { getFieldLocationLabel } from "../../services/validation.service";
import { useFieldApp } from "../../state/FieldAppContext";
import { colors, sharedStyles, spacing } from "../../theme/theme";

export default function ValidationScreen() {
  const { missions, validations, addValidation, selectedMissionId } = useFieldApp();
  const selected = missions.find((mission) => mission.id === selectedMissionId) ?? missions[0];
  const [missionId, setMissionId] = useState(selected?.id ?? "");
  const [plot, setPlot] = useState("A-03");
  const [species, setSpecies] = useState("Rhizophora mucronata");
  const [height, setHeight] = useState("7.8 m");
  const [ageNotes, setAgeNotes] = useState("Estimated age range 9–13 years; field approximation only.");
  const [health, setHealth] = useState("Healthy");
  const [gps, setGps] = useState(selected?.centerCoordinates ?? "");
  const [photoUri, setPhotoUri] = useState("");
  const [remarks, setRemarks] = useState("");

  const captureLocation = async () => {
    setGps(await getFieldLocationLabel());
  };

  const attachPhoto = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images"], quality: 0.8 });
    if (!result.canceled) {
      setPhotoUri(result.assets[0]?.uri ?? "");
    }
  };

  const submit = () => {
    const mission = missions.find((item) => item.id === missionId) ?? selected;
    addValidation({
      id: `val-local-${Date.now()}`,
      missionId,
      siteName: mission?.siteName ?? "Unknown site",
      monitoringPlot: plot,
      species,
      measuredHeight: height,
      ageNotes,
      healthStatus: health,
      gpsLocation: gps,
      fieldPhotoUri: photoUri,
      remarks,
      syncStatus: "pending_sync",
      createdAt: new Date().toLocaleString()
    });
    setRemarks("");
  };

  return (
    <AppShell>
      <ScreenHeader title="Field Validation" subtitle="Lightweight ground-truth capture for validators. Drafts are local-first and sync through the outbox." />

      <FormSection title="Ground-truth observation">
        <Text style={sharedStyles.label}>Mission</Text>
        <SegmentedChoice value={missionId} onChange={setMissionId} options={missions.map((mission) => ({ label: mission.code, value: mission.id }))} />
        <FieldInput label="Monitoring plot" value={plot} onChangeText={setPlot} />
        <FieldInput label="Actual species" value={species} onChangeText={setSpecies} />
        <FieldInput label="Measured height" value={height} onChangeText={setHeight} />
        <FieldInput label="Estimated age / approximation notes" value={ageNotes} onChangeText={setAgeNotes} multiline />
        <FieldInput label="Health status" value={health} onChangeText={setHealth} />
        <FieldInput label="Ground GPS location" value={gps} onChangeText={setGps} />
        <FieldInput label="Remarks" value={remarks} onChangeText={setRemarks} multiline />
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.sm }}>
          <PrimaryActionButton label="Capture GPS" variant="secondary" onPress={captureLocation} />
          <PrimaryActionButton label="Attach Field Photo" variant="secondary" onPress={attachPhoto} />
          <PrimaryActionButton label="Save Offline" onPress={submit} />
        </View>
        {photoUri ? <Text style={{ color: colors.muted }}>Photo attached: {photoUri}</Text> : null}
      </FormSection>

      <View style={[sharedStyles.card, { gap: spacing.md }]}>
        <Text style={{ color: colors.ink, fontSize: 18, fontWeight: "900" }}>Local validation drafts</Text>
        {validations.map((record) => (
          <View key={record.id} style={{ borderTopWidth: 1, borderTopColor: colors.line, paddingTop: spacing.md, gap: spacing.sm }}>
            <View style={{ flexDirection: "row", justifyContent: "space-between", gap: spacing.md }}>
              <View style={{ flex: 1 }}>
                <Text style={{ color: colors.ink, fontWeight: "900" }}>{record.monitoringPlot} · {record.species}</Text>
                <Text style={{ color: colors.muted }}>{record.siteName} · {record.gpsLocation}</Text>
              </View>
              <StatusBadge status={record.syncStatus} />
            </View>
          </View>
        ))}
      </View>
    </AppShell>
  );
}
