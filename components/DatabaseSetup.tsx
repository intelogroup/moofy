import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, ScrollView } from 'react-native';
import { router } from 'expo-router';
import { 
  runMigrations,
  seedData,
  resetDatabase,
  checkDatabaseHealth
} from '@/lib/migration';

export default function DatabaseSetup() {
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState<string>('');
  const [healthStatus, setHealthStatus] = useState<boolean | null>(null);

  const handleRunMigrations = async () => {
    setIsLoading(true);
    setStatus('Running migrations...');
    
    try {
      const result = await runMigrations();
      setStatus(result.message);
      
      if (result.success) {
        Alert.alert('Success', result.message);
        await checkHealth();
      } else {
        Alert.alert('Migration Instructions', result.message);
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      setStatus(`Error: ${message}`);
      Alert.alert('Error', message);
    } finally {
      setIsLoading(false);
    }
  };

  const checkHealth = async () => {
    try {
      const isHealthy = await checkDatabaseHealth();
      setHealthStatus(isHealthy);
      setStatus(isHealthy ? 'Database is healthy ✅' : 'Database needs setup ❌');
    } catch {
      setHealthStatus(false);
      setStatus('Health check failed ❌');
    }
  };

  const handleSeedData = async () => {
    setIsLoading(true);
    setStatus('Seeding data...');
    
    try {
      const result = await seedData();
      setStatus(result.message);
      
      if (result.success) {
        Alert.alert('Success', result.message);
      } else {
        Alert.alert('Error', result.message);
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      setStatus(`Error: ${message}`);
      Alert.alert('Error', message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetDatabase = async () => {
    Alert.alert(
      'Reset Database',
      'This will permanently delete all data. Are you sure?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: async () => {
            setIsLoading(true);
            setStatus('Resetting database...');
            
            try {
              const result = await resetDatabase();
              setStatus(result.message);
              
              if (result.success) {
                Alert.alert('Success', result.message);
              } else {
                Alert.alert('Error', result.message);
              }
            } catch (error) {
              const message = error instanceof Error ? error.message : 'Unknown error';
              setStatus(`Error: ${message}`);
              Alert.alert('Error', message);
            } finally {
              setIsLoading(false);
            }
          }
        }
      ]
    );
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Database Setup</Text>
      <Text style={styles.description}>
        Use these tools to set up and manage your database
      </Text>

      {/* Health Status */}
      <TouchableOpacity
        style={[styles.button, styles.healthButton]}
        onPress={checkHealth}
        disabled={isLoading}
      >
        <Text style={[styles.buttonText, styles.healthButtonText]}>
          Check Database Health
        </Text>
      </TouchableOpacity>

      {healthStatus !== null && (
        <View style={[styles.statusContainer, healthStatus ? styles.successStatus : styles.errorStatus]}>
          <Text style={styles.statusText}>
            {healthStatus ? '✅ Database is healthy' : '❌ Database needs setup'}
          </Text>
        </View>
      )}

      {status ? (
        <View style={styles.statusContainer}>
          <Text style={styles.statusText}>{status}</Text>
        </View>
      ) : null}

      <TouchableOpacity
        style={[styles.button, styles.primaryButton]}
        onPress={handleRunMigrations}
        disabled={isLoading}
      >
        <Text style={styles.buttonText}>
          {isLoading ? 'Running...' : 'Run Migrations'}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.button, styles.secondaryButton]}
        onPress={handleSeedData}
        disabled={isLoading}
      >
        <Text style={[styles.buttonText, styles.secondaryButtonText]}>
          Seed Data
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.button, styles.dangerButton]}
        onPress={handleResetDatabase}
        disabled={isLoading}
      >
        <Text style={styles.buttonText}>
          Reset Database
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.button, styles.linkButton]}
        onPress={() => router.push('/')}
        disabled={isLoading}
      >
        <Text style={[styles.buttonText, styles.linkButtonText]}>
          Back to Home
        </Text>
      </TouchableOpacity>

      <View style={styles.infoContainer}>
        <Text style={styles.infoTitle}>What each button does:</Text>
        <Text style={styles.infoText}>
          • <Text style={styles.bold}>Check Database Health:</Text> Verifies if tables exist and are accessible
        </Text>
        <Text style={styles.infoText}>
          • <Text style={styles.bold}>Run Migrations:</Text> Creates the database tables and sets up RLS policies
        </Text>
        <Text style={styles.infoText}>
          • <Text style={styles.bold}>Seed Data:</Text> Adds initial data (currently empty)
        </Text>
        <Text style={styles.infoText}>
          • <Text style={styles.bold}>Reset Database:</Text> Drops all tables and data (destructive!)
        </Text>
      </View>

      <View style={styles.manualContainer}>
        <Text style={styles.infoTitle}>Manual Setup (if automatic fails):</Text>
        <Text style={styles.infoText}>
          1. Go to your Supabase dashboard
        </Text>
        <Text style={styles.infoText}>
          2. Navigate to SQL Editor
        </Text>
        <Text style={styles.infoText}>
          3. Create a new query
        </Text>
        <Text style={styles.infoText}>
          4. Copy and paste the contents of database-schema.sql
        </Text>
        <Text style={styles.infoText}>
          5. Run the query
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f8fafc',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 8,
  },
  description: {
    fontSize: 16,
    color: '#6b7280',
    marginBottom: 24,
  },
  statusContainer: {
    backgroundColor: '#e5e7eb',
    padding: 12,
    borderRadius: 8,
    marginBottom: 20,
  },
  statusText: {
    fontSize: 14,
    color: '#374151',
    textAlign: 'center',
  },
  button: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    alignItems: 'center',
  },
  primaryButton: {
    backgroundColor: '#6366f1',
  },
  secondaryButton: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: '#6366f1',
  },
  dangerButton: {
    backgroundColor: '#ef4444',
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ffffff',
  },
  secondaryButtonText: {
    color: '#6366f1',
  },
  healthButton: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: '#10b981',
  },
  healthButtonText: {
    color: '#10b981',
  },
  successStatus: {
    backgroundColor: '#d1fae5',
    borderColor: '#10b981',
    borderWidth: 1,
  },
  errorStatus: {
    backgroundColor: '#fee2e2',
    borderColor: '#ef4444',
    borderWidth: 1,
  },
  manualContainer: {
    marginTop: 16,
    padding: 16,
    backgroundColor: '#fef3c7',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#f59e0b',
  },
  infoContainer: {
    marginTop: 32,
    padding: 16,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 12,
  },
  infoText: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 8,
    lineHeight: 20,
  },
  bold: {
    fontWeight: '600',
    color: '#374151',
  },
  linkButton: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: '#8b5cf6',
  },
  linkButtonText: {
    color: '#8b5cf6',
  },
});