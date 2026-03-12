import React, { useState } from 'react';
import {
  Linking,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View
} from 'react-native';
import DocumentPicker, { types } from 'react-native-document-picker';
import type { DriveFile, User } from '../types';
import { ActionButton } from '../components/ActionButton';
import { palette } from '../theme/palette';
import { formatBytes, formatDate } from '../utils/format';

type PickedFile = {
  uri: string;
  type: string;
  name: string;
};

type Props = {
  user: User;
  files: DriveFile[];
  loading: boolean;
  refreshing: boolean;
  busyFileId: string | null;
  error: string;
  onRefresh: () => Promise<void>;
  onUpload: (payload: { displayName: string; file: PickedFile }) => Promise<void>;
  onUpdate: (
    fileId: string,
    payload: { displayName?: string; file?: PickedFile }
  ) => Promise<void>;
  onDelete: (fileId: string) => Promise<void>;
  onLogout: () => Promise<void>;
};

export function HomeScreen({
  user,
  files,
  loading,
  refreshing,
  busyFileId,
  error,
  onRefresh,
  onUpload,
  onUpdate,
  onDelete,
  onLogout
}: Props) {
  const [uploadName, setUploadName] = useState('');
  const [selectedUploadFile, setSelectedUploadFile] = useState<PickedFile | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [replacementFile, setReplacementFile] = useState<PickedFile | null>(null);

  const pickFile = async () => {
    const [file] = await DocumentPicker.pick({
      type: [types.allFiles],
      copyTo: 'cachesDirectory'
    });

    return {
      uri: file.fileCopyUri || file.uri,
      type: file.type || 'application/octet-stream',
      name: file.name || `upload-${Date.now()}`
    };
  };

  const handlePickUpload = async () => {
    try {
      setSelectedUploadFile(await pickFile());
    } catch (pickerError) {
      if (!DocumentPicker.isCancel(pickerError)) {
        throw pickerError;
      }
    }
  };

  const handlePickReplacement = async () => {
    try {
      setReplacementFile(await pickFile());
    } catch (pickerError) {
      if (!DocumentPicker.isCancel(pickerError)) {
        throw pickerError;
      }
    }
  };

  const openEditor = (file: DriveFile) => {
    setEditingId(file._id);
    setEditName(file.displayName);
    setReplacementFile(null);
  };

  return (
    <ScrollView
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={palette.accent} />}>
      <View style={styles.hero}>
        <Text style={styles.eyebrow}>Native file hub</Text>
        <Text style={styles.title}>Hello, {user.name.split(' ')[0]}</Text>
        <Text style={styles.subtitle}>
          Upload to Cloudinary, keep metadata in MongoDB, and manage everything behind JWT-protected routes.
        </Text>
        <ActionButton label="Logout" tone="secondary" onPress={onLogout} style={styles.logout} />
      </View>

      <View style={styles.panel}>
        <Text style={styles.panelTitle}>Upload a new file</Text>
        <TextInput
          style={styles.input}
          placeholder="Display name"
          placeholderTextColor={palette.muted}
          value={uploadName}
          onChangeText={setUploadName}
        />
        <ActionButton
          label={selectedUploadFile ? `Picked: ${selectedUploadFile.name}` : 'Pick file'}
          tone="secondary"
          onPress={handlePickUpload}
        />
        <ActionButton
          label="Upload now"
          loading={loading}
          disabled={!selectedUploadFile}
          onPress={async () => {
            if (!selectedUploadFile) {
              return;
            }

            await onUpload({
              displayName: uploadName || selectedUploadFile.name,
              file: selectedUploadFile
            });

            setUploadName('');
            setSelectedUploadFile(null);
          }}
          style={styles.spaceTop}
        />
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <View style={styles.listHeader}>
        <Text style={styles.panelTitle}>Your files</Text>
        <Text style={styles.count}>{files.length} items</Text>
      </View>

      {files.map(file => (
        <View key={file._id} style={styles.fileCard}>
          <View style={styles.fileMeta}>
            <Text style={styles.fileName}>{file.displayName}</Text>
            <Text style={styles.fileSubtext}>
              {file.originalName} | {formatBytes(file.bytes)} | {formatDate(file.updatedAt)}
            </Text>
          </View>

          <View style={styles.actions}>
            <ActionButton
              label="Open"
              tone="secondary"
              onPress={() => Linking.openURL(file.secureUrl)}
              style={styles.action}
            />
            <ActionButton
              label="Edit"
              tone="secondary"
              onPress={() => openEditor(file)}
              style={styles.action}
            />
            <ActionButton
              label="Delete"
              tone="danger"
              loading={busyFileId === file._id}
              onPress={() => onDelete(file._id)}
              style={styles.action}
            />
          </View>

          {editingId === file._id ? (
            <View style={styles.editor}>
              <Text style={styles.editorTitle}>Update file</Text>
              <TextInput
                style={styles.input}
                placeholder="Rename this file"
                placeholderTextColor={palette.muted}
                value={editName}
                onChangeText={setEditName}
              />
              <ActionButton
                label={replacementFile ? `Replace with: ${replacementFile.name}` : 'Pick replacement file'}
                tone="secondary"
                onPress={handlePickReplacement}
              />
              <View style={styles.actions}>
                <ActionButton
                  label="Save changes"
                  loading={busyFileId === file._id}
                  onPress={async () => {
                    await onUpdate(file._id, {
                      displayName: editName,
                      file: replacementFile || undefined
                    });
                    setEditingId(null);
                    setReplacementFile(null);
                  }}
                  style={styles.action}
                />
                <ActionButton
                  label="Cancel"
                  tone="secondary"
                  onPress={() => {
                    setEditingId(null);
                    setReplacementFile(null);
                  }}
                  style={styles.action}
                />
              </View>
            </View>
          ) : null}
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: 20,
    paddingBottom: 32,
    backgroundColor: palette.ink
  },
  hero: {
    backgroundColor: palette.panel,
    borderRadius: 28,
    padding: 24,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: palette.line
  },
  eyebrow: {
    color: palette.gold,
    textTransform: 'uppercase',
    letterSpacing: 2,
    fontSize: 11,
    marginBottom: 10
  },
  title: {
    color: palette.text,
    fontSize: 30,
    fontWeight: '800'
  },
  subtitle: {
    color: palette.muted,
    marginTop: 10,
    lineHeight: 22
  },
  logout: {
    marginTop: 18,
    alignSelf: 'flex-start'
  },
  panel: {
    backgroundColor: palette.sand,
    borderRadius: 28,
    padding: 20,
    marginBottom: 16
  },
  panelTitle: {
    color: palette.ink,
    fontSize: 20,
    fontWeight: '800',
    marginBottom: 14
  },
  input: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#d8ccb4',
    backgroundColor: '#fffaf1',
    color: palette.ink,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
    marginBottom: 12
  },
  spaceTop: {
    marginTop: 12
  },
  error: {
    color: palette.danger,
    marginBottom: 16
  },
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12
  },
  count: {
    color: palette.muted,
    fontWeight: '600'
  },
  fileCard: {
    backgroundColor: palette.panel,
    borderRadius: 24,
    padding: 18,
    borderWidth: 1,
    borderColor: palette.line,
    marginBottom: 14
  },
  fileMeta: {
    flex: 1
  },
  fileName: {
    color: palette.text,
    fontSize: 17,
    fontWeight: '800'
  },
  fileSubtext: {
    color: palette.muted,
    marginTop: 6,
    lineHeight: 20
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 16
  },
  action: {
    flex: 1
  },
  editor: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: palette.line
  },
  editorTitle: {
    color: palette.text,
    fontWeight: '800',
    marginBottom: 12,
    fontSize: 16
  }
});
