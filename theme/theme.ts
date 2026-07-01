import { StyleSheet } from "react-native";

export const colors = {
  bg: "#f5f8f4",
  surface: "#ffffff",
  surfaceAlt: "#eef6f1",
  ink: "#10231d",
  muted: "#64746e",
  line: "#dce7e1",
  green: "#16704d",
  greenSoft: "#dff3e8",
  teal: "#118a8a",
  tealSoft: "#dff5f4",
  blue: "#2563eb",
  blueSoft: "#e8efff",
  amber: "#b7791f",
  amberSoft: "#fff3d6",
  red: "#c2413a",
  redSoft: "#fde8e7",
  purple: "#7c3aed",
  purpleSoft: "#efe8ff",
  gray: "#69736f",
  graySoft: "#edf1ef",
  darkGreen: "#0b3b2e"
};

export const spacing = {
  xs: 6,
  sm: 10,
  md: 14,
  lg: 20,
  xl: 28,
  xxl: 36
};

export const radius = {
  sm: 10,
  md: 16,
  lg: 22,
  pill: 999
};

export const typography = {
  title: 30,
  section: 20,
  cardTitle: 16,
  body: 14,
  small: 12
};

export const statusPalette: Record<string, { bg: string; fg: string }> = {
  planned: { bg: colors.blueSoft, fg: colors.blue },
  in_progress: { bg: colors.tealSoft, fg: colors.teal },
  postponed: { bg: colors.amberSoft, fg: colors.amber },
  rescheduled: { bg: colors.purpleSoft, fg: colors.purple },
  completed: { bg: colors.greenSoft, fg: colors.green },
  cancelled: { bg: colors.graySoft, fg: colors.gray },
  failed: { bg: colors.redSoft, fg: colors.red },
  flying: { bg: colors.tealSoft, fg: colors.teal },
  aborted: { bg: colors.amberSoft, fg: colors.amber },
  pending: { bg: colors.graySoft, fg: colors.gray },
  acceptable: { bg: colors.greenSoft, fg: colors.green },
  rejected: { bg: colors.redSoft, fg: colors.red },
  needs_recapture: { bg: colors.amberSoft, fg: colors.amber },
  passed: { bg: colors.greenSoft, fg: colors.green },
  conditional: { bg: colors.amberSoft, fg: colors.amber },
  synced: { bg: colors.greenSoft, fg: colors.green },
  pending_sync: { bg: colors.amberSoft, fg: colors.amber },
  syncing: { bg: colors.blueSoft, fg: colors.blue },
  conflict: { bg: colors.purpleSoft, fg: colors.purple },
  local_only: { bg: colors.graySoft, fg: colors.gray }
};

export const sharedStyles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bg
  },
  content: {
    padding: spacing.lg,
    gap: spacing.lg
  },
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.line,
    borderWidth: 1,
    borderRadius: radius.lg,
    padding: spacing.lg,
    shadowColor: "#0b3b2e",
    shadowOpacity: 0.08,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 2
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm
  },
  label: {
    color: colors.muted,
    fontSize: typography.small,
    fontWeight: "700",
    letterSpacing: 0.2,
    textTransform: "uppercase"
  },
  value: {
    color: colors.ink,
    fontSize: typography.body,
    fontWeight: "700"
  }
});
