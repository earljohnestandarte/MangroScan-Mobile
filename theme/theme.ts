import { Platform, StyleSheet } from "react-native";

/* ──────────────────────────────────────────────
   Color System — Environmental Technology Palette
   ────────────────────────────────────────────── */

export const colors = {
  /* Primary — Forest / Emerald / Teal */
  primary: "#1B6B4A",
  primaryLight: "#0D9668",
  primaryDark: "#145239",
  primarySoft: "#E2F5EC",

  /* Secondary — Ocean Blue / Cyan */
  secondary: "#2563EB",
  secondaryLight: "#0891B2",
  secondarySoft: "#EBF2FF",

  /* Neutrals */
  bg: "#F4F7F5",
  surface: "#FFFFFF",
  surfaceAlt: "#EEF6F1",
  surfaceElevated: "#FFFFFF",
  ink: "#0F1F1A",
  inkSecondary: "#374840",
  muted: "#64746E",
  subtle: "#94A39B",
  line: "#DDE5E0",
  lineLight: "#EDF2EF",

  /* Status */
  green: "#16A34A",
  greenSoft: "#DCFCE7",
  teal: "#0C7C7C",
  tealSoft: "#DFF5F4",
  blue: "#2563EB",
  blueSoft: "#DBEAFE",
  amber: "#D97706",
  amberSoft: "#FEF3C7",
  red: "#DC2626",
  redSoft: "#FEE2E2",
  purple: "#7C3AED",
  purpleSoft: "#EDE9FE",
  gray: "#6B7280",
  graySoft: "#F3F4F6",

  /* Accents */
  darkGreen: "#0B3B2E",
  white: "#FFFFFF",
  overlay: "rgba(15, 31, 26, 0.5)",

  /* Semantic cross-platform aliases */
  appBackground: "#F4F7F5",
  primarySurface: "#FFFFFF",
  secondarySurface: "#EEF6F1",
  mutedSurface: "#F7FAF8",
  elevatedSurface: "#FFFFFF",
  border: "#DDE5E0",
  borderStrong: "#AFC3B7",
  textPrimary: "#0F1F1A",
  textSecondary: "#374840",
  textMuted: "#64746E",
  brandAccent: "#1B6B4A",
  focusRing: "#2563EB",
  disabledSurface: "#E8EEEA",
  disabledText: "#7A8981",
  success: "#16803C",
  warning: "#B85F05",
  error: "#C62929",
  information: "#245FD2",
  successBorder: "#A8DFB8",
  warningBorder: "#E9CF75",
  errorBorder: "#EBAEAE",
  infoBorder: "#AAC8F6",
};

/* ──────────────────────────────────────────────
   Spacing — Strict 8-Point Grid
   ────────────────────────────────────────────── */

export const spacing = {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 40,
  xxxl: 48,
};

/* ──────────────────────────────────────────────
   Border Radius
   ────────────────────────────────────────────── */

export const radius = {
  xs: 6,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  pill: 999,
};

/* ──────────────────────────────────────────────
   Typography — Semantic Scale
   ────────────────────────────────────────────── */

export const typography = {
  display: { fontSize: 28, fontWeight: "700" as const, letterSpacing: -0.6 },
  heading: { fontSize: 20, fontWeight: "600" as const, letterSpacing: -0.3 },
  subheading: { fontSize: 17, fontWeight: "600" as const, letterSpacing: -0.2 },
  body: { fontSize: 15, fontWeight: "400" as const, letterSpacing: 0 },
  bodyMedium: { fontSize: 15, fontWeight: "500" as const, letterSpacing: 0 },
  caption: { fontSize: 13, fontWeight: "500" as const, letterSpacing: 0.1 },
  overline: { fontSize: 11, fontWeight: "600" as const, letterSpacing: 0.5 },
  metric: { fontSize: 32, fontWeight: "700" as const, letterSpacing: -0.5 },

  /* Backward compat aliases (font sizes only) */
  title: 28,
  section: 20,
  cardTitle: 17,
  small: 13,
};

/* ──────────────────────────────────────────────
   Shadows — Layered Depth
   ────────────────────────────────────────────── */

export const shadows = {
  sm: Platform.select({
    ios: {
      shadowColor: "#0B3B2E",
      shadowOpacity: 0.04,
      shadowRadius: 4,
      shadowOffset: { width: 0, height: 2 },
    },
    android: { elevation: 1 },
    web: { boxShadow: "0 2px 4px rgba(11, 59, 46, 0.04)" },
    default: {
      shadowColor: "#0B3B2E",
      shadowOpacity: 0.04,
      shadowRadius: 4,
      shadowOffset: { width: 0, height: 2 },
    },
  }),
  md: Platform.select({
    ios: {
      shadowColor: "#0B3B2E",
      shadowOpacity: 0.06,
      shadowRadius: 12,
      shadowOffset: { width: 0, height: 4 },
    },
    android: { elevation: 3 },
    web: { boxShadow: "0 4px 12px rgba(11, 59, 46, 0.06)" },
    default: {
      shadowColor: "#0B3B2E",
      shadowOpacity: 0.06,
      shadowRadius: 12,
      shadowOffset: { width: 0, height: 4 },
    },
  }),
  lg: Platform.select({
    ios: {
      shadowColor: "#0B3B2E",
      shadowOpacity: 0.1,
      shadowRadius: 24,
      shadowOffset: { width: 0, height: 8 },
    },
    android: { elevation: 6 },
    web: { boxShadow: "0 8px 24px rgba(11, 59, 46, 0.1)" },
    default: {
      shadowColor: "#0B3B2E",
      shadowOpacity: 0.1,
      shadowRadius: 24,
      shadowOffset: { width: 0, height: 8 },
    },
  }),
};

/* ──────────────────────────────────────────────
   Icon Sizes
   ────────────────────────────────────────────── */

export const iconSize = {
  sm: 16,
  md: 20,
  lg: 24,
  xl: 28,
};

export const touchTarget = {
  minimum: 44,
  comfortable: 48,
};

export const motion = {
  fast: 140,
  normal: 200,
};

/* ──────────────────────────────────────────────
   Status Palette — Semantic Mapping
   ────────────────────────────────────────────── */

export const statusPalette: Record<string, { bg: string; fg: string; dot: string }> = {
  draft: { bg: colors.graySoft, fg: colors.gray, dot: colors.gray },
  submitted: { bg: colors.blueSoft, fg: colors.blue, dot: colors.blue },
  approved: { bg: colors.greenSoft, fg: colors.green, dot: colors.green },
  pending_approval: { bg: colors.amberSoft, fg: colors.amber, dot: colors.amber },
  changes_requested: { bg: colors.amberSoft, fg: colors.amber, dot: colors.amber },
  available_for_download: { bg: colors.blueSoft, fg: colors.blue, dot: colors.blue },
  downloaded: { bg: colors.greenSoft, fg: colors.green, dot: colors.green },
  update_available: { bg: colors.purpleSoft, fg: colors.purple, dot: colors.purple },
  upload_pending: { bg: colors.amberSoft, fg: colors.amber, dot: colors.amber },
  uploading: { bg: colors.blueSoft, fg: colors.blue, dot: colors.blue },
  uploaded: { bg: colors.greenSoft, fg: colors.green, dot: colors.green },
  upload_failed: { bg: colors.redSoft, fg: colors.red, dot: colors.red },
  planned: { bg: colors.blueSoft, fg: colors.blue, dot: colors.blue },
  in_progress: { bg: colors.tealSoft, fg: colors.teal, dot: colors.teal },
  postponed: { bg: colors.amberSoft, fg: colors.amber, dot: colors.amber },
  rescheduled: { bg: colors.purpleSoft, fg: colors.purple, dot: colors.purple },
  completed: { bg: colors.greenSoft, fg: colors.green, dot: colors.green },
  cancelled: { bg: colors.graySoft, fg: colors.gray, dot: colors.gray },
  failed: { bg: colors.redSoft, fg: colors.red, dot: colors.red },
  flying: { bg: colors.tealSoft, fg: colors.teal, dot: colors.teal },
  aborted: { bg: colors.amberSoft, fg: colors.amber, dot: colors.amber },
  pending: { bg: colors.graySoft, fg: colors.gray, dot: colors.gray },
  acceptable: { bg: colors.greenSoft, fg: colors.green, dot: colors.green },
  rejected: { bg: colors.redSoft, fg: colors.red, dot: colors.red },
  needs_recapture: { bg: colors.amberSoft, fg: colors.amber, dot: colors.amber },
  passed: { bg: colors.greenSoft, fg: colors.green, dot: colors.green },
  conditional: { bg: colors.amberSoft, fg: colors.amber, dot: colors.amber },
  synced: { bg: colors.greenSoft, fg: colors.green, dot: colors.green },
  pending_sync: { bg: colors.amberSoft, fg: colors.amber, dot: colors.amber },
  syncing: { bg: colors.blueSoft, fg: colors.blue, dot: colors.blue },
  conflict: { bg: colors.purpleSoft, fg: colors.purple, dot: colors.purple },
  local_only: { bg: colors.graySoft, fg: colors.gray, dot: colors.gray },
};

export const matchingBorders: Record<string, string> = {
  [colors.primarySoft.toLowerCase()]: "#C6ECD9",
  [colors.secondarySoft.toLowerCase()]: "#D1E0FF",
  [colors.tealSoft.toLowerCase()]: "#C2ECEB",
  [colors.blueSoft.toLowerCase()]: "#C9E0FE",
  [colors.amberSoft.toLowerCase()]: "#FCE69B",
  [colors.redSoft.toLowerCase()]: "#FCD0D0",
  [colors.purpleSoft.toLowerCase()]: "#E4DDFE",
  [colors.greenSoft.toLowerCase()]: "#C3F8D3",
  [colors.graySoft.toLowerCase()]: "#E2E6E4",
};

export function getMatchingBorder(bgColor: string): string {
  const norm = bgColor.toLowerCase();
  return matchingBorders[norm] ?? colors.line;
}

/* ──────────────────────────────────────────────
   Shared Styles — Reusable Design Patterns
   ────────────────────────────────────────────── */

export const sharedStyles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  content: {
    padding: spacing.lg,
    gap: spacing.lg,
  },
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.line,
    borderWidth: 1,
    borderRadius: radius.lg,
    padding: spacing.md,
    ...shadows.md,
  },
  cardElevated: {
    backgroundColor: colors.surface,
    borderColor: colors.lineLight,
    borderWidth: 1,
    borderRadius: radius.lg,
    padding: spacing.lg,
    ...shadows.lg,
  },
  cardFlat: {
    backgroundColor: colors.surface,
    borderColor: colors.line,
    borderWidth: 1,
    borderRadius: radius.lg,
    padding: spacing.md,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  label: {
    color: colors.muted,
    fontSize: 11,
    fontWeight: "600",
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },
  value: {
    color: colors.ink,
    fontSize: 15,
    fontWeight: "600",
  },
  sectionTitle: {
    color: colors.ink,
    fontSize: 20,
    fontWeight: "600",
    letterSpacing: -0.3,
  },
  divider: {
    height: 1,
    backgroundColor: colors.lineLight,
  },
});
