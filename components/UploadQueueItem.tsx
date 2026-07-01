import { Pressable, Text, View } from "react-native";
import type { UploadRecord } from "../types/domain";
import { colors, radius, sharedStyles, spacing } from "../theme/theme";
import { StatusBadge } from "./StatusBadge";

export function UploadQueueItem({ upload, onRemove }: { upload: UploadRecord; onRemove: () => void }) {
  return (
    <View style={[sharedStyles.card, { gap: spacing.md }]}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", gap: spacing.md }}>
        <View style={{ flex: 1, gap: 4 }}>
          <Text style={{ color: colors.ink, fontSize: 16, fontWeight: "900" }}>{upload.fileName}</Text>
          <Text style={{ color: colors.muted, fontSize: 13 }}>
            {upload.dataType.replaceAll("_", " ")} · {upload.fileSize} · {upload.mimeType}
          </Text>
          <Text numberOfLines={1} style={{ color: colors.muted, fontSize: 12 }}>{upload.localUri}</Text>
        </View>
        <StatusBadge status={upload.syncStatus} />
      </View>
      <View style={{ height: 8, backgroundColor: colors.graySoft, borderRadius: radius.pill, overflow: "hidden" }}>
        <View style={{ width: `${upload.progress}%`, height: 8, backgroundColor: upload.syncStatus === "failed" ? colors.red : colors.green }} />
      </View>
      {upload.errorMessage ? <Text style={{ color: colors.red, fontWeight: "700" }}>{upload.errorMessage}</Text> : null}
      <View style={{ flexDirection: "row", gap: spacing.sm, flexWrap: "wrap" }}>
        <StatusBadge status={upload.qualityStatus} />
        <Pressable onPress={onRemove}>
          <Text style={{ color: colors.red, fontWeight: "900" }}>Remove from queue</Text>
        </Pressable>
      </View>
    </View>
  );
}
