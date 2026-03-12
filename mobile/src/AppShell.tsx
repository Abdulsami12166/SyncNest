import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { api } from './services/api';
import { storage } from './services/storage';
import { palette } from './theme/palette';
import type { DriveFile, User } from './types';
import { RegisterScreen } from './screens/RegisterScreen';
import { LoginScreen } from './screens/LoginScreen';
import { HomeScreen } from './screens/HomeScreen';

type ScreenMode = 'register' | 'login' | 'home';

export function AppShell() {
  const [mode, setMode] = useState<ScreenMode>('register');
  const [token, setToken] = useState<string>('');
  const [user, setUser] = useState<User | null>(null);
  const [files, setFiles] = useState<DriveFile[]>([]);
  const [initializing, setInitializing] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [busyFileId, setBusyFileId] = useState<string | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const boot = async () => {
      try {
        const session = await storage.readSession();

        if (session.token && session.user) {
          setToken(session.token);
          setUser(session.user);
          setMode('home');
          const response = await api.getFiles(session.token);
          setFiles(response.files);
        }
      } catch (bootError) {
        setError(bootError instanceof Error ? bootError.message : 'Failed to restore session.');
      } finally {
        setInitializing(false);
      }
    };

    boot();
  }, []);

  const persistAuth = async (nextToken: string, nextUser: User) => {
    await storage.saveSession(nextToken, nextUser);
    setToken(nextToken);
    setUser(nextUser);
    setMode('home');
    setError('');
  };

  const loadFiles = async (authToken = token) => {
    const response = await api.getFiles(authToken);
    setFiles(response.files);
  };

  if (initializing) {
    return (
      <SafeAreaView style={styles.centered}>
        <ActivityIndicator size="large" color={palette.accent} />
        <Text style={styles.loadingText}>Opening your drive...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.bgOrbOne} />
      <View style={styles.bgOrbTwo} />

      {mode === 'register' ? (
        <View style={styles.authWrap}>
          <RegisterScreen
            loading={submitting}
            error={error}
            onSwitch={() => {
              setError('');
              setMode('login');
            }}
            onSubmit={async payload => {
              setSubmitting(true);
              setError('');

              try {
                const response = await api.register(payload);
                await persistAuth(response.token, response.user);
                await loadFiles(response.token);
              } catch (submitError) {
                setError(
                  submitError instanceof Error ? submitError.message : 'Registration failed.'
                );
              } finally {
                setSubmitting(false);
              }
            }}
          />
        </View>
      ) : null}

      {mode === 'login' ? (
        <View style={styles.authWrap}>
          <LoginScreen
            loading={submitting}
            error={error}
            onSwitch={() => {
              setError('');
              setMode('register');
            }}
            onSubmit={async payload => {
              setSubmitting(true);
              setError('');

              try {
                const response = await api.login(payload);
                await persistAuth(response.token, response.user);
                await loadFiles(response.token);
              } catch (submitError) {
                setError(submitError instanceof Error ? submitError.message : 'Login failed.');
              } finally {
                setSubmitting(false);
              }
            }}
          />
        </View>
      ) : null}

      {mode === 'home' && user ? (
        <HomeScreen
          user={user}
          files={files}
          loading={submitting}
          refreshing={refreshing}
          busyFileId={busyFileId}
          error={error}
          onRefresh={async () => {
            setRefreshing(true);

            try {
              await loadFiles();
            } catch (refreshError) {
              setError(refreshError instanceof Error ? refreshError.message : 'Refresh failed.');
            } finally {
              setRefreshing(false);
            }
          }}
          onUpload={async payload => {
            setSubmitting(true);
            setError('');

            try {
              await api.uploadFile(token, payload);
              await loadFiles();
            } catch (uploadError) {
              setError(uploadError instanceof Error ? uploadError.message : 'Upload failed.');
            } finally {
              setSubmitting(false);
            }
          }}
          onUpdate={async (fileId, payload) => {
            setBusyFileId(fileId);
            setError('');

            try {
              await api.updateFile(token, fileId, payload);
              await loadFiles();
            } catch (updateError) {
              setError(updateError instanceof Error ? updateError.message : 'Update failed.');
            } finally {
              setBusyFileId(null);
            }
          }}
          onDelete={async fileId => {
            setBusyFileId(fileId);
            setError('');

            try {
              await api.deleteFile(token, fileId);
              await loadFiles();
            } catch (deleteError) {
              setError(deleteError instanceof Error ? deleteError.message : 'Delete failed.');
            } finally {
              setBusyFileId(null);
            }
          }}
          onLogout={async () => {
            await storage.clearSession();
            setToken('');
            setUser(null);
            setFiles([]);
            setMode('login');
            setError('');
            Alert.alert('Signed out', 'Your local session was removed from the device.');
          }}
        />
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: palette.ink
  },
  centered: {
    flex: 1,
    backgroundColor: palette.ink,
    alignItems: 'center',
    justifyContent: 'center'
  },
  loadingText: {
    marginTop: 14,
    color: palette.text,
    fontSize: 16
  },
  authWrap: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 20
  },
  bgOrbOne: {
    position: 'absolute',
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: '#173056',
    top: -40,
    right: -60,
    opacity: 0.35
  },
  bgOrbTwo: {
    position: 'absolute',
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: '#164334',
    bottom: 40,
    left: -40,
    opacity: 0.35
  }
});
