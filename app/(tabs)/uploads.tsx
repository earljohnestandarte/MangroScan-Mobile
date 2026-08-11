import * as Crypto from "expo-crypto";
import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Linking,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { AppShell } from "../../components/AppShell";
import {
  FieldInput,
  FormSection,
} from "../../components/FormSection";
import { PrimaryActionButton } from "../../components/PrimaryActionButton";
import { ScreenHeader } from "../../components/ScreenHeader";
import { SegmentedChoice } from "../../components/SegmentedChoice";
import { UploadQueueItem } from "../../components/UploadQueueItem";
import { mobileConfig } from "../../config/env";
import {
  canCaptureFlightMedia,
  isDuplicateMedia,
} from "../../services/domainPolicies";
import {
  deletePersistentFile,
  persistPickedFile,
} from "../../services/fileStorageService";
import { pickDroneFiles } from "../../services/uploads.service";
import {
  getFieldLocation,
  type FieldLocation,
} from "../../services/validation.service";
import { useAuth } from "../../state/AuthContext";
import { useFieldApp } from "../../state/FieldAppContext";
import {
  colors,
  sharedStyles,
  spacing,
} from "../../theme/theme";
import type { UploadDataType } from "../../types/domain";

type PickedDroneAsset =
  NonNullable<
    Awaited<ReturnType<typeof pickDroneFiles>>["assets"]
  >[number];

type Coordinates = {
  latitude: number;
  longitude: number;
};

type QueueResult = {
  queuedCount: number;
  failedAssets: PickedDroneAsset[];
  errors: string[];
};

export default function UploadsScreen() {
  const { user } = useAuth();

  const {
    missions,
    flights,
    uploads,
    addUpload,
    removeUpload,
    selectedMissionId,
  } = useFieldApp();

  const [missionId, setMissionId] = useState(selectedMissionId);
  const [flightSessionId, setFlightSessionId] = useState("");
  const [dataType, setDataType] =
    useState<UploadDataType>("rgb_image");

  const [notes, setNotes] = useState("");
  const [gps, setGps] = useState("");
  const [capturedLocation, setCapturedLocation] =
    useState<FieldLocation | null>(null);

  const [pendingAssets, setPendingAssets] = useState<
    PickedDroneAsset[]
  >([]);

  const [error, setError] = useState("");
  const [isPicking, setIsPicking] = useState(false);
  const [isQueueing, setIsQueueing] = useState(false);
  const [isCapturingGps, setIsCapturingGps] = useState(false);

  const missionFlights = useMemo(
    () =>
      flights.filter(
        (flight) => flight.missionId === missionId,
      ),
    [flights, missionId],
  );

  const selectedFlight = flights.find(
    (flight) => flight.id === flightSessionId,
  );

  const captureAllowed =
    canCaptureFlightMedia(selectedFlight);

  useEffect(() => {
    if (
      selectedMissionId
      && selectedMissionId !== missionId
    ) {
      setMissionId(selectedMissionId);
    }
  }, [missionId, selectedMissionId]);

  useEffect(() => {
    const selectedFlightStillExists =
      missionFlights.some(
        (flight) => flight.id === flightSessionId,
      );

    if (!selectedFlightStillExists) {
      setFlightSessionId(
        missionFlights[0]?.id ?? "",
      );
    }
  }, [flightSessionId, missionFlights]);

  const parseCoordinates = (
    value: string,
  ): Coordinates | null => {
    const [latitudeText, longitudeText] =
      value.split(",");

    if (
      latitudeText === undefined
      || longitudeText === undefined
    ) {
      return null;
    }

    const latitude = Number.parseFloat(
      latitudeText.trim(),
    );

    const longitude = Number.parseFloat(
      longitudeText.trim(),
    );

    if (
      !Number.isFinite(latitude)
      || !Number.isFinite(longitude)
      || latitude < -90
      || latitude > 90
      || longitude < -180
      || longitude > 180
    ) {
      return null;
    }

    return {
      latitude,
      longitude,
    };
  };

  const captureGps = async () => {
    if (isCapturingGps) {
      return;
    }

    setError("");
    setIsCapturingGps(true);

    try {
      const location = await getFieldLocation();

      setCapturedLocation(location);

      setGps(
        `${location.latitude.toFixed(6)}, `
        + `${location.longitude.toFixed(6)}`,
      );
    } catch (locationError) {
      const message =
        locationError instanceof Error
          ? locationError.message
          : "Could not capture the current location.";

      setError(message);

      Alert.alert(
        "Location unavailable",
        "You can enter the GPS coordinates manually, "
          + "or enable location access in the device settings.",
        [
          {
            text: "Enter Manually",
            style: "cancel",
          },
          {
            text: "Open Settings",
            onPress: () => {
              void Linking.openSettings();
            },
          },
        ],
      );
    } finally {
      setIsCapturingGps(false);
    }
  };

  const queueAssets = async (
    assets: PickedDroneAsset[],
    point: Coordinates,
    location: FieldLocation | null,
  ): Promise<QueueResult> => {
    if (!user) {
      throw new Error(
        "You must be logged in to queue media.",
      );
    }

    if (!missionId) {
      throw new Error(
        "Select a mission before adding media.",
      );
    }

    if (!flightSessionId) {
      throw new Error(
        "Select a flight session before adding media.",
      );
    }

    const failedAssets: PickedDroneAsset[] = [];
    const errors: string[] = [];

    let queuedCount = 0;

    for (const asset of assets) {
      const fileName =
        asset.name
        || `field-media-${Date.now()}`;

      const mimeType =
        asset.mimeType
        ?? "application/octet-stream";

      let persistedUri: string | null = null;

      try {
        const isImage =
          mimeType.startsWith("image/");

        const isVideo =
          mimeType.startsWith("video/");

        if (!isImage && !isVideo) {
          throw new Error(
            `${fileName} is not a supported image or video.`,
          );
        }

        if (
          typeof asset.size === "number"
          && asset.size > mobileConfig.maxMediaBytes
        ) {
          throw new Error(
            `${fileName} exceeds the configured `
              + `${(
                mobileConfig.maxMediaBytes
                / 1024
                / 1024
              ).toFixed(0)} MB limit.`,
          );
        }

        const localId = Crypto.randomUUID();

        const persisted = await persistPickedFile({
          sourceUri: asset.uri,
          userId: user.id,
          localId,
          fileName,
        });

        persistedUri = persisted.uri;

        if (
          persisted.size
          > mobileConfig.maxMediaBytes
        ) {
          throw new Error(
            `${fileName} exceeds the configured `
              + `${(
                mobileConfig.maxMediaBytes
                / 1024
                / 1024
              ).toFixed(0)} MB limit.`,
          );
        }

        const duplicate = isDuplicateMedia(
          {
            missionId,
            flightSessionId,
            fileName,
            fileSizeBytes: persisted.size,
            checksumSha256:
              persisted.checksumSha256,
          },
          uploads,
        );

        if (duplicate) {
          throw new Error(
            `${fileName} is already in this `
              + "flight's upload queue.",
          );
        }

        const timestamp =
          new Date().toISOString();

        await addUpload({
          localId,
          missionId,
          flightSessionId,

          dataType: isVideo
            ? "video"
            : dataType,

          fileName,
          fileSizeBytes: persisted.size,
          mimeType,

          localUri: asset.uri,
          persistentUri: persisted.uri,
          checksumSha256:
            persisted.checksumSha256,

          captureLatitude: point.latitude,
          captureLongitude: point.longitude,

          captureAccuracyMeters:
            location?.accuracyMeters,

          captureAltitudeMeters:
            location?.altitudeMeters,

          locationCapturedAt:
            location?.capturedAt
            ?? timestamp,

          locationSource: location
            ? "device_gps"
            : "manual",

          qualityStatus: "pending",
          notes,
          progress: 0,
          mediaState: "queued",
          syncStatus: "pending",
          createdAt: timestamp,
          updatedAt: timestamp,
        });

        /*
         * The persisted file now belongs to the upload
         * queue, so it must not be removed in the catch
         * block.
         */
        persistedUri = null;
        queuedCount += 1;
      } catch (assetError) {
        if (persistedUri) {
          try {
            await deletePersistentFile(
              persistedUri,
            );
          } catch {
            /*
             * Do not replace the original queueing error
             * if temporary-file cleanup also fails.
             */
          }
        }

        failedAssets.push(asset);

        errors.push(
          assetError instanceof Error
            ? assetError.message
            : `Could not queue ${fileName}.`,
        );
      }
    }

    return {
      queuedCount,
      failedAssets,
      errors,
    };
  };

  const showQueueResult = (
    result: QueueResult,
  ) => {
    setPendingAssets(result.failedAssets);

    if (!result.errors.length) {
      setError("");
      setNotes("");
      return;
    }

    const queuedMessage =
      result.queuedCount > 0
        ? `${result.queuedCount} ${
          result.queuedCount === 1
            ? "file was"
            : "files were"
        } queued successfully. `
        : "";

    setError(
      queuedMessage
      + result.errors.join("\n"),
    );
  };

  const addPickedFiles = async () => {
    if (
      !user
      || !missionId
      || !flightSessionId
      || isPicking
    ) {
      return;
    }

    setError("");
    setIsPicking(true);

    try {
      /*
       * Open the media picker first.
       *
       * Location permission must not block access to the
       * device's image and video library.
       */
      const result = await pickDroneFiles();

      if (
        result.canceled
        || !result.assets?.length
      ) {
        return;
      }

      const selectedAssets = result.assets;
      const point = parseCoordinates(gps);

      /*
       * Keep the selected files pending when no valid
       * coordinates are available. The user can then:
       *
       * 1. enter coordinates manually, or
       * 2. retry GPS capture, or
       * 3. enable location access in device settings.
       */
      if (!point) {
        setPendingAssets(selectedAssets);

        setError(
          `${selectedAssets.length} ${
            selectedAssets.length === 1
              ? "file was"
              : "files were"
          } selected. Enter valid GPS coordinates `
            + "manually or tap Capture GPS, then "
            + "tap Queue Selected Media.",
        );

        return;
      }

      const queueResult = await queueAssets(
        selectedAssets,
        point,
        capturedLocation,
      );

      showQueueResult(queueResult);
    } catch (pickError) {
      setError(
        pickError instanceof Error
          ? pickError.message
          : "Could not import the selected media.",
      );
    } finally {
      setIsPicking(false);
    }
  };

  const queuePendingAssets = async () => {
    if (
      !pendingAssets.length
      || isQueueing
    ) {
      return;
    }

    setError("");

    const point = parseCoordinates(gps);

    if (!point) {
      setError(
        "Enter valid coordinates in the format "
          + '"latitude, longitude", or tap '
          + "Capture GPS.",
      );

      return;
    }

    setIsQueueing(true);

    try {
      const queueResult = await queueAssets(
        pendingAssets,
        point,
        capturedLocation,
      );

      showQueueResult(queueResult);
    } catch (queueError) {
      setError(
        queueError instanceof Error
          ? queueError.message
          : "Could not add the selected media "
            + "to the upload queue.",
      );
    } finally {
      setIsQueueing(false);
    }
  };

  const clearPendingAssets = () => {
    if (isQueueing) {
      return;
    }

    setPendingAssets([]);
    setError("");
  };

  return (
    <AppShell>
      <ScreenHeader
        title="Recorded Data Import"
        subtitle={
          "Files are copied into durable app storage "
          + "before entering the resumable upload queue."
        }
      />

      {!missions.length ? (
        <Text style={styles.mutedText}>
          Download a mission before importing media.
        </Text>
      ) : (
        <FormSection title="Import metadata">
          <Text style={sharedStyles.label}>
            Mission
          </Text>

          <SegmentedChoice
            value={missionId}
            onChange={setMissionId}
            options={missions.map((mission) => ({
              label: mission.code,
              value: mission.id,
            }))}
          />

          <Text style={sharedStyles.label}>
            Flight session
          </Text>

          <SegmentedChoice
            value={flightSessionId}
            onChange={setFlightSessionId}
            options={missionFlights.map(
              (flight) => ({
                label: flight.code,
                value: flight.id,
              }),
            )}
          />

          <Text style={sharedStyles.label}>
            Data type
          </Text>

          <SegmentedChoice
            value={dataType}
            onChange={setDataType}
            options={[
              {
                label: "RGB image",
                value: "rgb_image",
              },
              {
                label: "Video",
                value: "video",
              },
              {
                label: "Field photo",
                value: "field_photo",
              },
            ]}
          />

          <FieldInput
            label="Notes"
            value={notes}
            onChangeText={setNotes}
            multiline
          />

          <FieldInput
            label="Media GPS coordinates"
            value={gps}
            onChangeText={(value) => {
              setGps(value);

              /*
               * Coordinates edited manually should no
               * longer retain device-GPS accuracy and
               * altitude metadata.
               */
              setCapturedLocation(null);
            }}
            placeholder="-8.123456, 115.123456"
          />

          <Text style={styles.mutedText}>
            These coordinates will place AI detections
            on the ground-truth validation map.
          </Text>

          {!captureAllowed ? (
            <Text style={styles.errorText}>
              Media can be captured only for an approved
              flight that is in progress or completed.
            </Text>
          ) : null}

          {error ? (
            <Text style={styles.errorText}>
              {error}
            </Text>
          ) : null}

          {pendingAssets.length > 0 ? (
            <View style={styles.pendingPanel}>
              <Text style={sharedStyles.sectionTitle}>
                {pendingAssets.length} selected{" "}
                {pendingAssets.length === 1
                  ? "file"
                  : "files"}
              </Text>

              <Text style={styles.mutedText}>
                Enter coordinates manually or capture
                GPS, then queue the selected media.
              </Text>

              {pendingAssets
                .slice(0, 3)
                .map((asset, index) => (
                  <Text
                    key={`${asset.uri}-${index}`}
                    numberOfLines={1}
                    ellipsizeMode="middle"
                    style={styles.pendingFileName}
                  >
                    {asset.name}
                  </Text>
                ))}

              {pendingAssets.length > 3 ? (
                <Text style={styles.mutedText}>
                  And {pendingAssets.length - 3} more
                </Text>
              ) : null}
            </View>
          ) : null}

          <View style={styles.actionRow}>
            <PrimaryActionButton
              disabled={
                !captureAllowed
                || isCapturingGps
              }
              label={
                isCapturingGps
                  ? "Capturing GPS..."
                  : "Capture GPS"
              }
              variant="secondary"
              icon="location-outline"
              onPress={() => {
                void captureGps();
              }}
            />

            <PrimaryActionButton
              disabled={
                !captureAllowed
                || isPicking
              }
              label={
                isPicking
                  ? "Opening Library..."
                  : "Pick Images or Videos"
              }
              icon="folder-open-outline"
              onPress={() => {
                void addPickedFiles();
              }}
            />

            {pendingAssets.length > 0 ? (
              <PrimaryActionButton
                disabled={
                  !captureAllowed
                  || isQueueing
                }
                label={
                  isQueueing
                    ? "Adding Media..."
                    : `Queue ${pendingAssets.length} Selected`
                }
                icon="cloud-upload-outline"
                onPress={() => {
                  void queuePendingAssets();
                }}
              />
            ) : null}

            {pendingAssets.length > 0 ? (
              <PrimaryActionButton
                disabled={isQueueing}
                label="Clear Selection"
                variant="secondary"
                icon="close-outline"
                onPress={clearPendingAssets}
              />
            ) : null}
          </View>
        </FormSection>
      )}

      <View style={styles.queueSection}>
        <Text style={sharedStyles.sectionTitle}>
          Local upload queue ({uploads.length})
        </Text>

        {!uploads.length ? (
          <Text style={styles.mutedText}>
            No media queued.
          </Text>
        ) : null}

        {uploads.map((upload) => (
          <UploadQueueItem
            key={upload.localId}
            upload={upload}
            onRemove={() => {
              void removeUpload(upload.localId);
            }}
          />
        ))}
      </View>
    </AppShell>
  );
}

const styles = StyleSheet.create({
  actionRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.xs,
  },

  queueSection: {
    gap: spacing.sm,
  },

  pendingPanel: {
    gap: spacing.xs,
    padding: spacing.sm,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.muted,
    borderRadius: 12,
  },

  pendingFileName: {
    color: colors.muted,
  },

  mutedText: {
    color: colors.muted,
  },

  errorText: {
    color: colors.red,
  },
});