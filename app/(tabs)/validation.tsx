import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { useState } from "react";
import { Text, View, Image, Pressable } from "react-native";
import { AppShell } from "../../components/AppShell";
import { FieldInput, FormSection } from "../../components/FormSection";
import { PrimaryActionButton } from "../../components/PrimaryActionButton";
import { ScreenHeader } from "../../components/ScreenHeader";
import { SegmentedChoice } from "../../components/SegmentedChoice";
import { StatusBadge } from "../../components/StatusBadge";
import { getFieldLocationLabel } from "../../services/validation.service";
import { useFieldApp } from "../../state/FieldAppContext";
import { colors, radius, sharedStyles, spacing, shadows, getMatchingBorder } from "../../theme/theme";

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
    const coords = await getFieldLocationLabel();
    setGps(coords);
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
      <ScreenHeader 
        title="Field Validation" 
        subtitle="Collect and record ground-truth observations on canopy height, species classifications, and health indicators." 
      />

      <FormSection title="Ground-Truth Observation">
        <Text style={sharedStyles.label}>Mission Selection</Text>
        <SegmentedChoice 
          value={missionId} 
          onChange={setMissionId} 
          options={missions.map((mission) => ({ label: mission.code, value: mission.id }))} 
        />
        
        <View style={{ flexDirection: "row", gap: spacing.md }}>
          <View style={{ flex: 1 }}>
            <FieldInput label="Monitoring Plot" value={plot} onChangeText={setPlot} placeholder="e.g. A-03" />
          </View>
          <View style={{ flex: 1 }}>
            <FieldInput label="Measured Height" value={height} onChangeText={setHeight} placeholder="e.g. 7.8 m" />
          </View>
        </View>

        <FieldInput label="Actual Species Identification" value={species} onChangeText={setSpecies} placeholder="e.g. Rhizophora mucronata" />
        
        <FieldInput label="Estimated Age / Approximation Notes" value={ageNotes} onChangeText={setAgeNotes} multiline placeholder="Record growth indicators..." />
        
        <FieldInput label="Health Status" value={health} onChangeText={setHealth} placeholder="e.g. Healthy crown, minor yellowing" />
        
        <View style={{ gap: spacing.xxs }}>
          <FieldInput label="Ground GPS Coordinates" value={gps} onChangeText={setGps} placeholder="Latitude, Longitude" />
        </View>

        <FieldInput label="Validation Remarks" value={remarks} onChangeText={setRemarks} multiline placeholder="Add notes on physical site conditions, tide level, or soil characteristics..." />

        {/* Thumbnail Preview if attached */}
        {photoUri ? (
          <View style={{ 
            flexDirection: "row", 
            alignItems: "center", 
            gap: spacing.sm, 
            backgroundColor: colors.surfaceAlt, 
            padding: spacing.sm, 
            borderRadius: radius.md,
            borderWidth: 1,
            borderColor: colors.line
          }}>
            <Image source={{ uri: photoUri }} style={{ width: 48, height: 48, borderRadius: radius.xs }} />
            <View style={{ flex: 1 }}>
              <Text style={{ color: colors.ink, fontWeight: "600", fontSize: 14 }} numberOfLines={1}>Field Photo Attached</Text>
              <Text style={{ color: colors.muted, fontSize: 12 }} numberOfLines={1}>{photoUri}</Text>
            </View>
            <Pressable onPress={() => setPhotoUri("")} style={{ padding: spacing.xs }}>
              <Ionicons name="close-circle" size={20} color={colors.red} />
            </Pressable>
          </View>
        ) : null}

        {/* Actions Button Grid */}
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.xs }}>
          <PrimaryActionButton 
            label="Capture GPS" 
            variant="secondary" 
            icon="location-outline" 
            onPress={captureLocation} 
          />
          <PrimaryActionButton 
            label="Attach Photo" 
            variant="secondary" 
            icon="camera-outline" 
            onPress={attachPhoto} 
          />
          <PrimaryActionButton 
            label="Save Draft Offline" 
            icon="save-outline" 
            onPress={submit} 
          />
        </View>
      </FormSection>

      {/* Validation Drafts History */}
      <View style={{ gap: spacing.sm }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.xs }}>
          <Ionicons name="leaf-outline" size={18} color={colors.ink} />
          <Text style={sharedStyles.sectionTitle}>Local Validation Drafts</Text>
          <View style={{ 
            backgroundColor: colors.surfaceAlt, 
            borderRadius: radius.pill, 
            paddingHorizontal: spacing.xs, 
            paddingVertical: 2 
          }}>
            <Text style={{ color: colors.primary, fontSize: 11, fontWeight: "600" }}>{validations.length}</Text>
          </View>
        </View>

        {validations.length === 0 ? (
          <Text style={{ color: colors.muted, textAlign: "center", paddingVertical: spacing.lg }}>
            No validation records collected yet.
          </Text>
        ) : (
          validations.map((record, index) => (
            <View 
              key={record.id} 
              style={{ 
                backgroundColor: colors.primarySoft,
                borderColor: getMatchingBorder(colors.primarySoft),
                borderWidth: 1,
                borderRadius: radius.lg,
                padding: spacing.md,
                gap: spacing.sm,
                ...shadows.md,
              }}
            >
              <View style={{ flexDirection: "row", justifyContent: "space-between", gap: spacing.md, alignItems: "flex-start" }}>
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={{ color: colors.ink, fontWeight: "600", fontSize: 16 }}>
                    Plot {record.monitoringPlot} · {record.species}
                  </Text>
                  <Text style={{ color: colors.muted, fontSize: 13 }}>
                    {record.siteName}
                  </Text>
                </View>
                <StatusBadge status={record.syncStatus} />
              </View>

              <View style={sharedStyles.divider} />

              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.md }}>
                <View style={{ minWidth: 100, flex: 1 }}>
                  <Text style={sharedStyles.label}>Height</Text>
                  <Text style={sharedStyles.value}>{record.measuredHeight}</Text>
                </View>
                <View style={{ minWidth: 100, flex: 1 }}>
                  <Text style={sharedStyles.label}>Coordinates</Text>
                  <Text style={sharedStyles.value}>{record.gpsLocation}</Text>
                </View>
                <View style={{ minWidth: 100, flex: 1 }}>
                  <Text style={sharedStyles.label}>Health</Text>
                  <Text style={sharedStyles.value}>{record.healthStatus}</Text>
                </View>
              </View>

              {record.remarks ? (
                <Text style={{ color: colors.muted, fontSize: 13, lineHeight: 18, fontStyle: "italic" }}>
                  "{record.remarks}"
                </Text>
              ) : null}

              {record.fieldPhotoUri ? (
                <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.xs }}>
                  <Ionicons name="image-outline" size={14} color={colors.primary} />
                  <Text style={{ color: colors.primary, fontSize: 12, fontWeight: "500" }}>Photo Attached</Text>
                </View>
              ) : null}
            </View>
          ))
        )}
      </View>
    </AppShell>
  );
}
