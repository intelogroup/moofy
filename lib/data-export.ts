import * as FileSystem from 'expo-file-system';
// import * as Sharing from 'expo-sharing'; // Will be conditionally imported
import { Platform } from 'react-native';
import { format } from 'date-fns';

interface BowelMovementExport {
  id: string;
  timestamp: Date;
  success: boolean;
  strainLevel: number;
  bristolType?: number;
  duration?: number;
  notes?: string;
}

export type ExportFormat = 'csv' | 'json';

export class DataExportService {
  static async exportData(
    movements: BowelMovementExport[],
    format: ExportFormat = 'csv',
    dateRange?: { start: Date; end: Date }
  ): Promise<string | null> {
    try {
      let filteredMovements = movements;

      // Filter by date range if provided
      if (dateRange) {
        filteredMovements = movements.filter(
          m => m.timestamp >= dateRange.start && m.timestamp <= dateRange.end
        );
      }

      if (filteredMovements.length === 0) {
        throw new Error('No data to export for the selected period');
      }

      const exportData = format === 'csv' 
        ? this.generateCSV(filteredMovements)
        : this.generateJSON(filteredMovements);

      const fileName = DataExportService.generateFileName(format, dateRange);
      
      if (Platform.OS === 'web') {
        return DataExportService.downloadForWeb(exportData, fileName);
      } else {
        return DataExportService.shareForMobile(exportData, fileName);
      }
    } catch (error) {
      console.error('Error exporting data:', error);
      throw error;
    }
  }

  private static generateCSV(movements: BowelMovementExport[]): string {
    const headers = [
      'Date',
      'Time',
      'Success',
      'Strain Level',
      'Bristol Type',
      'Duration (minutes)',
      'Notes'
    ];

    const csvRows = [
      headers.join(','),
      ...movements.map(movement => [
        format(movement.timestamp, 'yyyy-MM-dd'),
        format(movement.timestamp, 'HH:mm:ss'),
        movement.success ? 'Yes' : 'No',
        movement.strainLevel.toString(),
        movement.bristolType?.toString() || '',
        movement.duration?.toString() || '',
        `"${(movement.notes || '').replace(/"/g, '""')}"` // Escape quotes in CSV
      ].join(','))
    ];

    return csvRows.join('\n');
  }

  private static generateJSON(movements: BowelMovementExport[]): string {
    const exportObject = {
      exportDate: new Date().toISOString(),
      totalRecords: movements.length,
      data: movements.map(movement => ({
        id: movement.id,
        date: format(movement.timestamp, 'yyyy-MM-dd'),
        time: format(movement.timestamp, 'HH:mm:ss'),
        timestamp: movement.timestamp.toISOString(),
        success: movement.success,
        strainLevel: movement.strainLevel,
        bristolType: movement.bristolType,
        durationMinutes: movement.duration,
        notes: movement.notes
      }))
    };

    return JSON.stringify(exportObject, null, 2);
  }

  private static generateFileName(formatType: ExportFormat, dateRange?: { start: Date; end: Date }): string {
    const timestamp = format(new Date(), 'yyyy-MM-dd');
    const rangeStr = dateRange 
      ? `_${format(dateRange.start, 'yyyy-MM-dd')}_to_${format(dateRange.end, 'yyyy-MM-dd')}`
      : '';
    
    return `bowel_health_data${rangeStr}_${timestamp}.${formatType}`;
  }

  private static async shareForMobile(data: string, fileName: string): Promise<string> {
    try {
      const fileUri = `${FileSystem.documentDirectory}${fileName}`;
      
      await FileSystem.writeAsStringAsync(fileUri, data, {
        encoding: FileSystem.EncodingType.UTF8,
      });

      // Dynamically import expo-sharing for mobile platforms
      const Sharing = await import('expo-sharing');
      
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(fileUri, {
          mimeType: fileName.endsWith('.csv') ? 'text/csv' : 'application/json',
          dialogTitle: 'Export Bowel Health Data',
        });
      } else {
        throw new Error('Sharing is not available on this device');
      }

      return fileUri;
    } catch (error) {
      console.error('Error sharing file on mobile:', error);
      throw error;
    }
  }

  private static downloadForWeb(data: string, fileName: string): string {
    try {
      const blob = new Blob([data], { 
        type: fileName.endsWith('.csv') ? 'text/csv' : 'application/json' 
      });
      
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      return url;
    } catch (error) {
      console.error('Error downloading file on web:', error);
      throw error;
    }
  }

  static async generateHealthReport(
    movements: BowelMovementExport[],
    analytics: {
      consistencyScore: number;
      weeklyAverage: number;
      currentStreak: number;
      strainDistribution: { [key: number]: number };
      bristolDistribution: { [key: number]: number };
    }
  ): Promise<string> {
    const reportDate = format(new Date(), 'MMMM dd, yyyy');
    const totalMovements = movements.length;
    const dateRange = movements.length > 0 
      ? `${format(Math.min(...movements.map(m => m.timestamp.getTime())), 'MMM dd, yyyy')} - ${format(Math.max(...movements.map(m => m.timestamp.getTime())), 'MMM dd, yyyy')}`
      : 'No data';

    const report = `
BOWEL HEALTH REPORT
Generated on: ${reportDate}

=== SUMMARY ===
Total Movements Logged: ${totalMovements}
Date Range: ${dateRange}
Consistency Score: ${analytics.consistencyScore}%
Weekly Average: ${analytics.weeklyAverage} movements
Current Streak: ${analytics.currentStreak} days

=== STRAIN LEVEL DISTRIBUTION ===
${Object.entries(analytics.strainDistribution)
  .map(([level, count]) => {
    const percentage = totalMovements > 0 ? ((count / totalMovements) * 100).toFixed(1) : '0.0';
    const levelName = ['', 'Very Easy', 'Easy', 'Moderate', 'Difficult', 'Very Difficult'][parseInt(level)] || 'Unknown';
    return `Level ${level} (${levelName}): ${count} (${percentage}%)`;
  })
  .join('\n')}

=== BRISTOL STOOL TYPE DISTRIBUTION ===
${Object.entries(analytics.bristolDistribution)
  .filter(([, count]) => count > 0)
  .map(([type, count]) => {
    const percentage = totalMovements > 0 ? ((count / totalMovements) * 100).toFixed(1) : '0.0';
    const typeName = [
      '', 'Separate hard lumps', 'Lumpy sausage', 'Cracked sausage', 
      'Smooth sausage', 'Soft blobs', 'Fluffy pieces', 'Watery'
    ][parseInt(type)] || 'Unknown';
    return `Type ${type} (${typeName}): ${count} (${percentage}%)`;
  })
  .join('\n')}

=== HEALTH INSIGHTS ===
${this.generateHealthInsights(analytics)}

=== RECOMMENDATIONS ===
${this.generateRecommendations(analytics)}

---
This report was generated by your Bowel Health Tracker app.
For medical concerns, please consult with a healthcare professional.
    `.trim();

    return report;
  }

  private static generateHealthInsights(analytics: {
    consistencyScore: number;
    strainDistribution: { [key: number]: number };
    bristolDistribution: { [key: number]: number };
  }): string {
    const insights = [];

    if (analytics.consistencyScore >= 80) {
      insights.push('✅ Excellent consistency! Your bowel movements are very regular.');
    } else if (analytics.consistencyScore >= 60) {
      insights.push('👍 Good consistency. You\'re on the right track.');
    } else {
      insights.push('⚠️ Consistency could be improved. Consider lifestyle adjustments.');
    }

    const highStrainCount = (analytics.strainDistribution[4] || 0) + (analytics.strainDistribution[5] || 0);
    const totalMovements = Object.values(analytics.strainDistribution).reduce((a, b) => a + b, 0);
    
    if (totalMovements > 0 && (highStrainCount / totalMovements) > 0.3) {
      insights.push('⚠️ High strain levels detected. Consider increasing fiber and water intake.');
    }

    const hardStoolCount = (analytics.bristolDistribution[1] || 0) + (analytics.bristolDistribution[2] || 0);
    if (totalMovements > 0 && (hardStoolCount / totalMovements) > 0.3) {
      insights.push('💧 Signs of constipation. Increase water and fiber intake.');
    }

    const looseStoolCount = (analytics.bristolDistribution[6] || 0) + (analytics.bristolDistribution[7] || 0);
    if (totalMovements > 0 && (looseStoolCount / totalMovements) > 0.3) {
      insights.push('🍎 Loose stools detected. Consider dietary adjustments and stay hydrated.');
    }

    return insights.join('\n');
  }

  private static generateRecommendations(analytics: {
    consistencyScore: number;
    strainDistribution: { [key: number]: number };
  }): string {
    const recommendations = [
      '• Maintain a regular eating schedule',
      '• Stay hydrated (8+ glasses of water daily)',
      '• Include fiber-rich foods in your diet',
      '• Exercise regularly to promote healthy digestion',
      '• Manage stress through relaxation techniques'
    ];

    const totalMovements = Object.values(analytics.strainDistribution).reduce((a, b) => a + b, 0);
    const highStrainCount = (analytics.strainDistribution[4] || 0) + (analytics.strainDistribution[5] || 0);
    
    if (totalMovements > 0 && (highStrainCount / totalMovements) > 0.2) {
      recommendations.push('• Consider a stool softener (consult your doctor)');
      recommendations.push('• Try a squatting position or footstool while using the toilet');
    }

    if (analytics.consistencyScore < 60) {
      recommendations.push('• Establish a regular bathroom routine');
      recommendations.push('• Consider probiotic foods or supplements');
    }

    return recommendations.join('\n');
  }
}