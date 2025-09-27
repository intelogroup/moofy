import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform } from 'react-native';
import { supabase } from '@/lib/supabase';
import { COLORS, TYPOGRAPHY, SPACING, BORDER_RADIUS } from '@/constants/theme';
import { Database, RefreshCw } from 'lucide-react-native';

export default function SupabaseStatus() {
  const [status, setStatus] = useState<'checking' | 'connected' | 'error'>('checking');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [lastSaved, setLastSaved] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const checkConnection = async () => {
    setIsRefreshing(true);
    try {
      // Try to fetch a single row from the bowel_movements table
      const { data, error } = await supabase
        .from('bowel_movements')
        .select('created_at')
        .order('created_at', { ascending: false })
        .limit(1);

      if (error) {
        console.error('Supabase connection error:', error);
        setStatus('error');
        setErrorMessage(error.message);
        setLastSaved(null);
      } else {
        setStatus('connected');
        setErrorMessage(null);
        if (data && data.length > 0) {
          // Format the date nicely
          const date = new Date(data[0].created_at);
          setLastSaved(date.toLocaleString());
        } else {
          setLastSaved('No entries found');
        }
      }
    } catch (error) {
      console.error('Error checking Supabase connection:', error);
      setStatus('error');
      setErrorMessage(error instanceof Error ? error.message : 'Unknown error');
      setLastSaved(null);
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    checkConnection();
  }, []);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.titleContainer}>
          <Database size={18} color={COLORS.primary} />
          <Text style={styles.title}>Supabase Status</Text>
        </View>
        <TouchableOpacity 
          style={styles.refreshButton} 
          onPress={checkConnection}
          disabled={isRefreshing}
        >
          <RefreshCw 
            size={16} 
            color={COLORS.primary} 
            style={isRefreshing ? styles.rotating : undefined} 
          />
        </TouchableOpacity>
      </View>
      
      <View style={styles.content}>
        <View style={styles.statusRow}>
          <Text style={styles.label}>Connection:</Text>
          <View style={[
            styles.statusBadge, 
            status === 'connected' ? styles.statusConnected : 
            status === 'error' ? styles.statusError : 
            styles.statusChecking
          ]}>
            <Text style={styles.statusText}>
              {status === 'connected' ? 'Connected' : 
               status === 'error' ? 'Error' : 
               'Checking...'}
            </Text>
          </View>
        </View>
        
        {lastSaved && (
          <View style={styles.statusRow}>
            <Text style={styles.label}>Last Entry:</Text>
            <Text style={styles.valueText}>{lastSaved}</Text>
          </View>
        )}
        
        {errorMessage && (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{errorMessage}</Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.xl,
    marginHorizontal: SPACING.xl,
    marginBottom: SPACING.xl,
    ...Platform.select({
      ios: {
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
      },
      android: {
        elevation: 4,
      },
      web: {
        boxShadow: '0px 2px 8px rgba(0, 0, 0, 0.1)',
      },
    }),
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray100,
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  title: {
    fontSize: TYPOGRAPHY.fontSizes.base,
    fontWeight: TYPOGRAPHY.fontWeights.semibold,
    color: COLORS.textPrimary,
  },
  refreshButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.gray100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rotating: {
    transform: [{ rotate: '45deg' }],
  },
  content: {
    padding: SPACING.lg,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.sm,
  },
  label: {
    fontSize: TYPOGRAPHY.fontSizes.sm,
    fontWeight: TYPOGRAPHY.fontWeights.medium,
    color: COLORS.textSecondary,
  },
  valueText: {
    fontSize: TYPOGRAPHY.fontSizes.sm,
    color: COLORS.textPrimary,
  },
  statusBadge: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs / 2,
    borderRadius: BORDER_RADIUS.md,
  },
  statusConnected: {
    backgroundColor: COLORS.success + '20',
  },
  statusError: {
    backgroundColor: COLORS.error + '20',
  },
  statusChecking: {
    backgroundColor: COLORS.gray200,
  },
  statusText: {
    fontSize: TYPOGRAPHY.fontSizes.xs,
    fontWeight: TYPOGRAPHY.fontWeights.medium,
    color: COLORS.textPrimary,
  },
  errorContainer: {
    marginTop: SPACING.sm,
    padding: SPACING.sm,
    backgroundColor: COLORS.error + '10',
    borderRadius: BORDER_RADIUS.md,
  },
  errorText: {
    fontSize: TYPOGRAPHY.fontSizes.xs,
    color: COLORS.error,
  },
});