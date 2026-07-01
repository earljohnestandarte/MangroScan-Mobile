import * as DocumentPicker from "expo-document-picker";

export async function pickDroneFiles() {
  return DocumentPicker.getDocumentAsync({
    multiple: true,
    copyToCacheDirectory: true,
    type: "*/*"
  });
}
