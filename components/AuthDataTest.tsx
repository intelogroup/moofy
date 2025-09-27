import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Button, ActivityIndicator } from 'react-native';
import { useAuth } from '@/providers/auth-provider';
import { useBowelMovements } from '@/providers/bowel-movement-provider';
import { supabase } from '@/lib/supabase';

export default function AuthDataTest() {
  const { user, signInWithPassword, signOut } = useAuth();
  const { movements, isLoading, error } = useBowelMovements();
  const [testEmail, setTestEmail] = useState<string>('test@example.com');
  const [testPassword, setTestPassword] = useState<string>('password123');
  const [authStatus, setAuthStatus] = useState<string>('');
  const [dataStatus, setDataStatus] = useState<string>('');

  // Check if we have a session on mount
  useEffect(() => {
    const checkSession = async () => {
      const { data } = await supabase.auth.getSession();
      if (data.session) {
        setAuthStatus(`Session found: ${data.session.user.email}`);
      } else {
        setAuthStatus('No active session');
      }
    };
    
    checkSession();
  }, []);

  // Update data status when movements change
  useEffect(() => {
    if (isLoading) {
      setDataStatus('Loading data...');
    } else if (error) {
      setDataStatus(`Error: ${error}`);
    } else {
      setDataStatus(`Loaded ${movements.length} movements`);
    }
  }, [movements, isLoading, error]);

  const handleSignIn = async () => {
    try {
      setAuthStatus('Signing in...');
      await signInWithPassword(testEmail, testPassword);
      setAuthStatus('Signed in successfully');
    } catch (error) {
      setAuthStatus(`Sign in failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  const handleSignOut = async () => {
    try {
      setAuthStatus('Signing out...');
      await signOut();
      setAuthStatus('Signed out successfully');
    } catch (error) {
      setAuthStatus(`Sign out failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Auth Data Test</Text>
      
      <View style={styles.statusContainer}>
        <Text style={styles.label}>Auth Status:</Text>
        <Text style={styles.status}>{user ? `Logged in as ${user.email}` : 'Not logged in'}</Text>
        <Text style={styles.detail}>{authStatus}</Text>
      </View>
      
      <View style={styles.statusContainer}>
        <Text style={styles.label}>Data Status:</Text>
        {isLoading ? (
          <ActivityIndicator size="small" color="#0000ff" />
        ) : (
          <Text style={styles.status}>{dataStatus}</Text>
        )}
        <Text style={styles.detail}>
          {user ? 'User is authenticated, data should load from Supabase' : 'User is not authenticated, using local data'}
        </Text>
      </View>
      
      <View style={styles.buttonContainer}>
        {!user ? (
          <Button title="Sign In" onPress={handleSignIn} />
        ) : (
          <Button title="Sign Out" onPress={handleSignOut} />
        )}
      </View>
      
      <View style={styles.dataContainer}>
        <Text style={styles.label}>Data Preview:</Text>
        {movements.length > 0 ? (
          movements.slice(0, 3).map((movement, index) => (
            <View key={movement.id} style={styles.dataItem}>
              <Text>
                {index + 1}. {movement.timestamp.toLocaleString()} - 
                Strain: {movement.strainLevel}, 
                Bristol: {movement.bristolType || 'N/A'}
              </Text>
            </View>
          ))
        ) : (
          <Text style={styles.noData}>No data available</Text>
        )}
        {movements.length > 3 && (
          <Text style={styles.moreData}>...and {movements.length - 3} more</Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    marginVertical: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  statusContainer: {
    marginBottom: 16,
  },
  label: {
    fontWeight: 'bold',
    marginBottom: 4,
  },
  status: {
    fontSize: 16,
  },
  detail: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  buttonContainer: {
    marginVertical: 16,
  },
  dataContainer: {
    marginTop: 16,
  },
  dataItem: {
    padding: 8,
    backgroundColor: '#fff',
    borderRadius: 4,
    marginVertical: 4,
  },
  noData: {
    fontStyle: 'italic',
    color: '#666',
  },
  moreData: {
    marginTop: 8,
    fontStyle: 'italic',
    color: '#666',
  },
});