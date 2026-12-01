import { File } from "expo-file-system";

export interface TelemetryCoordinates {
  latitude: number;
  longitude: number;
  altitude?: number;
  pointsCount?: number;
}

export interface SrtTelemetryPoint {
  latitude: number;
  longitude: number;
  altitude?: number;
  timestamp?: string;
}

export interface SrtParseResult {
  valid: boolean;
  points: SrtTelemetryPoint[];
  firstPoint?: SrtTelemetryPoint;
  lastPoint?: SrtTelemetryPoint;
  centerCoordinates?: {
    latitude: number;
    longitude: number;
    altitude?: number;
  };
  pointsCount: number;
  summary: string;
  error?: string;
}

/**
 * Check whether a file is an .srt subtitle telemetry file based on extension or mime type.
 */
export function isSrtFile(fileName: string, mimeType?: string): boolean {
  const lowerName = fileName.toLowerCase();
  if (lowerName.endsWith(".srt")) return true;
  if (mimeType && (mimeType.includes("subrip") || mimeType.includes("srt"))) return true;
  return false;
}

/**
 * Check whether a file is a video file.
 */
export function isVideoFile(fileName: string, mimeType?: string): boolean {
  const lowerName = fileName.toLowerCase();
  const videoExtensions = [".mp4", ".mov", ".avi", ".mkv", ".m4v", ".webm"];
  if (videoExtensions.some((ext) => lowerName.endsWith(ext))) return true;
  if (mimeType && mimeType.startsWith("video/")) return true;
  return false;
}

/**
 * Strip file extension to retrieve the base name for pairing video with .srt.
 */
export function stripExtension(fileName: string): string {
  const lastDot = fileName.lastIndexOf(".");
  if (lastDot <= 0) return fileName;
  return fileName.substring(0, lastDot);
}

/**
 * Read the text content of a local file (e.g. .srt file picked via document picker).
 */
export async function readTextFile(uri: string): Promise<string> {
  try {
    const file = new File(uri);
    if (typeof (file as unknown as { text?: () => Promise<string> }).text === "function") {
      return await (file as unknown as { text: () => Promise<string> }).text();
    }
  } catch {
    // Continue to standard fetch fallback
  }

  try {
    const res = await fetch(uri);
    return await res.text();
  } catch (error) {
    console.warn("Failed to read text file at uri:", uri, error);
    return "";
  }
}

/**
 * Parse an .srt file's text content to extract GPS telemetry coordinates.
 * Supports DJI subtitle formats:
 * - Bracketed: [latitude: 14.599512] [longitude: 120.984222] [rel_alt: 25.4 abs_alt: 35.1]
 * - Function format: GPS(120.9845, 14.5998, 30.5) or HOME(120.9842, 14.5995)
 * - Labeled: Latitude: 14.5995, Longitude: 120.9842
 */
export function parseSrtContent(content: string): SrtParseResult {
  if (!content || !content.trim()) {
    return {
      valid: false,
      points: [],
      pointsCount: 0,
      summary: "Empty .SRT file",
      error: "The provided .SRT file is empty.",
    };
  }

  const points: SrtTelemetryPoint[] = [];
  const blocks = content.split(/\r?\n\r?\n/);

  for (const block of blocks) {
    if (!block.trim()) continue;

    // Pattern 1: [latitude: ...] [longitude: ...] or lat: ..., lon: ...
    const latRegex = /\[?\s*(?:latitude|lat)\s*[:=]\s*([+-]?\d+(?:\.\d+)?)\s*\]?/i;
    const lonRegex = /\[?\s*(?:longitude|long|lon)\s*[:=]\s*([+-]?\d+(?:\.\d+)?)\s*\]?/i;
    const altRegex = /\[?\s*(?:altitude|abs_alt|rel_alt|alt)\s*[:=]\s*([+-]?\d+(?:\.\d+)?)\s*m?\s*\]?/i;

    const latMatch = block.match(latRegex);
    const lonMatch = block.match(lonRegex);
    const altMatch = block.match(altRegex);

    if (latMatch && lonMatch) {
      const lat = parseFloat(latMatch[1]);
      const lon = parseFloat(lonMatch[1]);
      const alt = altMatch ? parseFloat(altMatch[1]) : undefined;

      if (!isNaN(lat) && !isNaN(lon) && lat >= -90 && lat <= 90 && lon >= -180 && lon <= 180) {
        // Exclude dummy (0, 0) coordinates if uninitialized
        if (lat !== 0 || lon !== 0) {
          points.push({ latitude: lat, longitude: lon, altitude: alt });
          continue;
        }
      }
    }

    // Pattern 2: GPS(lon, lat, alt) or GPS(lat, lon, alt) or HOME(lon, lat)
    const gpsMatch = block.match(/(?:GPS|HOME)\s*\(\s*([+-]?\d+(?:\.\d+)?)\s*,\s*([+-]?\d+(?:\.\d+)?)(?:\s*,\s*([+-]?\d+(?:\.\d+)?))?\s*\)/i);
    if (gpsMatch) {
      const val1 = parseFloat(gpsMatch[1]);
      const val2 = parseFloat(gpsMatch[2]);
      const val3 = gpsMatch[3] ? parseFloat(gpsMatch[3]) : undefined;
      let lat: number;
      let lon: number;

      if (Math.abs(val1) > 90 && Math.abs(val2) <= 90) {
        lon = val1;
        lat = val2;
      } else if (Math.abs(val2) > 90 && Math.abs(val1) <= 90) {
        lon = val2;
        lat = val1;
      } else {
        // Standard DJI format is (longitude, latitude, altitude)
        lon = val1;
        lat = val2;
      }

      if (!isNaN(lat) && !isNaN(lon) && lat >= -90 && lat <= 90 && lon >= -180 && lon <= 180) {
        if (lat !== 0 || lon !== 0) {
          points.push({ latitude: lat, longitude: lon, altitude: val3 });
          continue;
        }
      }
    }
  }

  if (points.length === 0) {
    return {
      valid: false,
      points: [],
      pointsCount: 0,
      summary: "No valid GPS coordinates found in .SRT file",
      error: "No GPS coordinates found. Ensure the drone recorded subtitle telemetry (.SRT) with latitude and longitude coordinates.",
    };
  }

  const firstPoint = points[0];
  const lastPoint = points[points.length - 1];

  let sumLat = 0;
  let sumLon = 0;
  let sumAlt = 0;
  let altCount = 0;

  for (const pt of points) {
    sumLat += pt.latitude;
    sumLon += pt.longitude;
    if (pt.altitude !== undefined) {
      sumAlt += pt.altitude;
      altCount++;
    }
  }

  const avgLat = sumLat / points.length;
  const avgLon = sumLon / points.length;
  const avgAlt = altCount > 0 ? sumAlt / altCount : undefined;

  const latDir = avgLat >= 0 ? "N" : "S";
  const lonDir = avgLon >= 0 ? "E" : "W";
  const formattedLat = Math.abs(avgLat).toFixed(5);
  const formattedLon = Math.abs(avgLon).toFixed(5);

  const summary = `${formattedLat}° ${latDir}, ${formattedLon}° ${lonDir} (${points.length} GPS pts)`;

  return {
    valid: true,
    points,
    firstPoint,
    lastPoint,
    centerCoordinates: {
      latitude: avgLat,
      longitude: avgLon,
      altitude: avgAlt,
    },
    pointsCount: points.length,
    summary,
  };
}
