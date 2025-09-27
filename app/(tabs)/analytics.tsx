import React, { useState, useEffect, useRef } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity,
  Dimensions,
  Animated,
  Easing
} from 'react-native';
import { 
  BarChart3, 
  TrendingUp, 
  Calendar, 
  Clock,
  Target,
  Award,
  Activity,
  Lightbulb,
  Droplets,
  Utensils,
  LineChart,
  PieChart
} from 'lucide-react-native';
import { useBowelMovements } from '@/providers/bowel-movement-provider';
import { COLORS, TYPOGRAPHY, SPACING, BORDER_RADIUS, SHADOWS } from '@/constants/theme';
import CustomHeader from '@/components/CustomHeader';

const { width: screenWidth } = Dimensions.get('window');

type TimeRange = 'week' | 'month' | 'all';

interface AnalyticsCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: React.ReactNode;
  color: string;
  trend?: 'up' | 'down' | 'neutral';
  size?: 'normal' | 'large';
  testID?: string;
}

function AnalyticsCard({ title, value, subtitle, icon, color, trend, size = 'normal', testID }: AnalyticsCardProps) {
  return (
    <View 
      style={[
        styles.analyticsCard, 
        size === 'large' && styles.analyticsCardLarge
      ]}
      testID={testID}
    >
      <View style={styles.cardContent}>
        <View style={styles.cardHeader}>
          <View style={[styles.cardIcon, { backgroundColor: color + '15' }]}>
            {icon}
          </View>
          {trend && (
            <View style={[
              styles.trendIndicator,
              { backgroundColor: trend === 'up' ? COLORS.success + '15' : trend === 'down' ? COLORS.error + '15' : COLORS.gray100 }
            ]}>
              <TrendingUp 
                size={10} 
                color={trend === 'up' ? COLORS.success : trend === 'down' ? COLORS.error : COLORS.textSecondary}
                style={trend === 'down' ? { transform: [{ rotate: '180deg' }] } : undefined}
              />
            </View>
          )}
        </View>
        <Text style={[styles.cardValue, size === 'large' && styles.cardValueLarge]} numberOfLines={1}>{value}</Text>
        <Text style={styles.cardTitle} numberOfLines={1}>{title}</Text>
        {subtitle && <Text style={styles.cardSubtitle} numberOfLines={1}>{subtitle}</Text>}
      </View>
    </View>
  );
}

interface SimpleBarChartProps {
  data: { label: string; value: number; color: string }[];
  title: string;
  maxValue?: number;
}

function SimpleBarChart({ data, title, maxValue }: SimpleBarChartProps) {
  const chartWidth = screenWidth - (SPACING.xl * 4);
  const barWidth = Math.max(8, Math.min(20, (chartWidth - (data.length - 1) * SPACING.xs) / data.length));
  const chartHeight = 70;
  const max = maxValue || Math.max(...data.map(d => d.value)) || 1;
  
  // Animation values - recreate when data length changes
  const barHeights = useRef<Animated.Value[]>([]).current;
  
  // Ensure we have the right number of animated values
  useEffect(() => {
    // Adjust array length to match data
    while (barHeights.length < data.length) {
      barHeights.push(new Animated.Value(0));
    }
    while (barHeights.length > data.length) {
      barHeights.pop();
    }
  }, [data.length]);
  
  useEffect(() => {
    if (barHeights.length === 0) return;
    
    // Reset all animations
    barHeights.forEach(anim => anim.setValue(0));
    
    const animations = data
      .map((item, index) => {
        if (!barHeights[index]) return null;
        const targetHeight = Math.max(2, (item.value / max) * (chartHeight - 10));
        return Animated.timing(barHeights[index], {
          toValue: targetHeight,
          duration: 400,
          useNativeDriver: false,
          easing: Easing.out(Easing.quad)
        });
      })
      .filter((animation): animation is Animated.CompositeAnimation => animation !== null);
    
    if (animations.length > 0) {
      const staggeredAnimation = Animated.stagger(30, animations);
      staggeredAnimation.start();
      
      return () => {
        staggeredAnimation.stop();
      };
    }
  }, [data, max, chartHeight]);

  return (
    <View style={styles.chartContainer}>
      <View style={styles.chartHeader}>
        <Text style={styles.chartTitle}>{title}</Text>
        {data.some(d => d.value > 0) && (
          <View style={styles.chartLegend}>
            <BarChart3 size={14} color={COLORS.textTertiary} />
          </View>
        )}
      </View>
      <View style={styles.chart}>
        <View style={[styles.chartBars, { height: chartHeight }]}>
          {data.map((item, index) => {
            return (
              <View key={index} style={styles.barContainer}>
                <View style={styles.barWrapper}>
                  <Animated.View 
                    style={[
                      styles.bar,
                      {
                        height: barHeights[index],
                        width: barWidth,
                        backgroundColor: item.color,
                        borderRadius: barWidth / 4,
                      }
                    ]} 
                  >
                    {item.value > 0 && (
                      <View style={styles.barValueInside}>
                        <Text style={styles.barValueInsideText}>{item.value}</Text>
                      </View>
                    )}
                  </Animated.View>
                </View>
                <Text style={styles.barLabel} numberOfLines={1}>{item.label}</Text>
              </View>
            );
          })}
        </View>
      </View>
    </View>
  );
}

export default function AnalyticsScreen() {
  const {
    movements,
    getConsistencyScore,
    getStrainDistribution,
    getBristolDistribution,
    getTimeOfDayPattern,
    getWeeklyPattern,
    getAverageDuration,
    getWeeklyAverage,
    getStreak
  } = useBowelMovements();
  
  const [timeRange, setTimeRange] = useState<TimeRange>('month');

  const consistencyScore = getConsistencyScore();
  const strainDistribution = getStrainDistribution();
  const bristolDistribution = getBristolDistribution();
  const timeOfDayPattern = getTimeOfDayPattern();
  const weeklyPattern = getWeeklyPattern();
  const averageDuration = getAverageDuration();
  const weeklyAverage = getWeeklyAverage();
  const currentStreak = getStreak();

  const getFilteredMovements = () => {
    const now = new Date();
    let startDate = new Date();
    
    switch (timeRange) {
      case 'week':
        startDate.setDate(now.getDate() - 7);
        break;
      case 'month':
        startDate.setDate(now.getDate() - 30);
        break;
      case 'all':
      default:
        return movements;
    }
    
    return movements.filter(m => m.timestamp >= startDate);
  };

  const filteredMovements = getFilteredMovements();

  const getHealthInsights = () => {
    const insights = [];
    
    if (consistencyScore >= 80) {
      insights.push({
        type: 'success' as const,
        title: 'Excellent Consistency!',
        message: 'Your bowel movement patterns are very regular and healthy.',
      });
    } else if (consistencyScore >= 60) {
      insights.push({
        type: 'info' as const,
        title: 'Good Progress',
        message: 'Your consistency is improving. Keep maintaining healthy habits.',
      });
    } else {
      insights.push({
        type: 'warning' as const,
        title: 'Room for Improvement',
        message: 'Consider increasing fiber intake and staying hydrated for better regularity.',
      });
    }

    const avgStrain = Object.entries(strainDistribution).reduce((sum, [level, count]) => {
      return sum + (parseInt(level) * count);
    }, 0) / Math.max(1, Object.values(strainDistribution).reduce((a, b) => a + b, 0));

    if (avgStrain > 3.5) {
      insights.push({
        type: 'warning' as const,
        title: 'High Strain Levels',
        message: 'Consider increasing water and fiber intake to reduce strain during bowel movements.',
      });
    }

    if (currentStreak >= 7) {
      insights.push({
        type: 'success' as const,
        title: 'Great Streak!',
        message: `You've maintained daily movements for ${currentStreak} days. Keep it up!`,
      });
    }

    return insights;
  };

  const healthInsights = getHealthInsights();

  // Prepare chart data
  const strainChartData = Object.entries(strainDistribution).map(([level, count]) => ({
    label: `L${level}`,
    value: count,
    color: COLORS.strain[parseInt(level) as keyof typeof COLORS.strain] || COLORS.primary,
    tooltip: ['Very Easy', 'Easy', 'Moderate', 'Difficult', 'Very Difficult'][parseInt(level) - 1] || '',
  }));

  const bristolChartData = Object.entries(bristolDistribution)
    .filter(([, count]) => count > 0)
    .map(([type, count]) => {
      // Create a gradient of colors from type 1 (hard) to type 7 (watery)
      const typeNum = parseInt(type);
      let color;
      if (typeNum <= 2) color = COLORS.error; // Hard (constipation)
      else if (typeNum <= 4) color = COLORS.success; // Ideal
      else color = COLORS.warning; // Too soft/watery
      
      return {
        label: `T${type}`,
        value: count,
        color,
        tooltip: [
          'Separate hard lumps',
          'Lumpy sausage',
          'Cracked sausage',
          'Smooth sausage',
          'Soft blobs',
          'Fluffy pieces',
          'Watery'
        ][typeNum - 1] || '',
      };
    });

  // Sort time data by hour for better visualization
  const timeChartData = Object.entries(timeOfDayPattern)
    .filter(([, count]) => count > 0)
    .map(([hour, count]) => {
      const hourNum = parseInt(hour);
      // Color gradient based on time of day
      let color;
      if (hourNum >= 5 && hourNum <= 10) color = COLORS.secondary; // Morning
      else if (hourNum >= 11 && hourNum <= 16) color = COLORS.accent; // Afternoon
      else color = COLORS.primaryDark; // Evening/Night
      
      // Format hour for display
      const formattedHour = hourNum === 0 ? '12am' : 
                           hourNum < 12 ? `${hourNum}am` : 
                           hourNum === 12 ? '12pm' : 
                           `${hourNum-12}pm`;
      
      return {
        label: formattedHour,
        value: count,
        color,
        hour: hourNum, // Keep original hour for sorting
      };
    })
    .sort((a, b) => a.hour - b.hour) // Sort by hour of day
    .slice(0, 8); // Show top 8 hours

  const weeklyChartData = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day, index) => {
    const value = weeklyPattern[index] || 0;
    // Highlight days with more activity
    const color = value > 0 ? 
                 value > 2 ? COLORS.accent : 
                 COLORS.accentLight : 
                 COLORS.gray300;
    
    return {
      label: day,
      value,
      color,
    };
  });

  if (movements.length === 0) {
    return (
      <View style={styles.container}>
        <CustomHeader />
        <View style={styles.emptyContainer}>
          <View style={styles.emptyIcon}>
            <BarChart3 size={48} color={COLORS.textTertiary} />
          </View>
          <Text style={styles.emptyTitle}>No Analytics Yet</Text>
          <Text style={styles.emptySubtitle}>
            Start logging your bowel movements to see detailed analytics and insights.
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CustomHeader />
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>Analytics</Text>
          <Text style={styles.subtitle}>Health insights and patterns</Text>
        </View>

        {/* Time Range Selector */}
        <View style={styles.timeRangeContainer}>
          {(['week', 'month', 'all'] as TimeRange[]).map((range) => (
            <TouchableOpacity
              key={range}
              style={[
                styles.timeRangeButton,
                timeRange === range && styles.timeRangeButtonActive,
              ]}
              onPress={() => setTimeRange(range)}
              activeOpacity={0.7}
            >
              <Text style={[
                styles.timeRangeText,
                timeRange === range && styles.timeRangeTextActive,
              ]}>
                {range === 'all' ? 'All Time' : range.charAt(0).toUpperCase() + range.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Key Metrics */}
        <View style={styles.keyMetricsContainer}>
          <Text style={styles.sectionTitle}>Key Metrics</Text>
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false} 
            style={styles.metricsGrid}
            contentContainerStyle={{ paddingRight: SPACING.xl, gap: SPACING.sm }}
          >
            <AnalyticsCard
              title="Total"
              value={filteredMovements.length}
              icon={<Activity size={16} color={COLORS.primary} />}
              color={COLORS.primary}
              testID="total-movements-card"
            />
            <AnalyticsCard
              title="Weekly"
              value={weeklyAverage}
              icon={<Calendar size={16} color={COLORS.secondary} />}
              color={COLORS.secondary}
              testID="weekly-average-card"
            />
            <AnalyticsCard
              title="Streak"
              value={`${currentStreak}d`}
              icon={<Award size={16} color={COLORS.accent} />}
              color={COLORS.accent}
              testID="streak-card"
            />
            <AnalyticsCard
              title="Consistency"
              value={`${consistencyScore}%`}
              subtitle={consistencyScore >= 80 ? 'Excellent' : consistencyScore >= 60 ? 'Good' : 'Needs Work'}
              icon={<Target size={16} color={COLORS.info} />}
              color={COLORS.info}
              trend={consistencyScore >= 80 ? 'up' : consistencyScore >= 60 ? 'neutral' : 'down'}
              testID="consistency-card"
            />
          </ScrollView>
          
          {/* Health Indicators */}
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false} 
            style={styles.healthIndicatorsContainer}
            contentContainerStyle={{ paddingHorizontal: SPACING.xl, gap: SPACING.xs }}
          >
            {averageDuration > 0 && (
              <AnalyticsCard
                title="Avg Duration"
                value={`${averageDuration}m`}
                icon={<Clock size={16} color={COLORS.primary} />}
                color={COLORS.primary}
                testID="duration-card"
              />
            )}
            
            {/* Hydration Recommendation */}
            <AnalyticsCard
              title="Hydration"
              value={strainChartData.some(d => d.label === 'L4' || d.label === 'L5' && d.value > 0) ? 
                    "Need Water" : "Good"}
              icon={<Droplets size={16} color={COLORS.info} />}
              color={COLORS.info}
              trend={strainChartData.some(d => d.label === 'L4' || d.label === 'L5' && d.value > 0) ? 'down' : 'up'}
              testID="hydration-card"
            />
            
            {/* Fiber Recommendation */}
            <AnalyticsCard
              title="Fiber"
              value={bristolChartData.some(d => (d.label === 'T1' || d.label === 'T2') && d.value > 0) ? 
                    "Need More" : "Good"}
              icon={<Utensils size={16} color={COLORS.secondary} />}
              color={COLORS.secondary}
              trend={bristolChartData.some(d => (d.label === 'T1' || d.label === 'T2') && d.value > 0) ? 'down' : 'up'}
              testID="fiber-card"
            />
          </ScrollView>
        </View>

        {/* Pattern Analysis */}
        <View style={styles.patternAnalysisContainer}>
          <Text style={styles.sectionTitle}>Pattern Analysis</Text>
          
          {/* Charts Grid */}
          <View style={styles.chartsGrid}>
            {/* Weekly Pattern */}
            <View style={styles.chartHalf}>
              <SimpleBarChart
                data={weeklyChartData}
                title="Weekly Pattern"
              />
            </View>
            
            {/* Time of Day Pattern */}
            {timeChartData.length > 0 && (
              <View style={styles.chartHalf}>
                <SimpleBarChart
                  data={timeChartData.slice(0, 6)}
                  title="Time of Day"
                />
              </View>
            )}
          </View>
          
          {/* Health Indicators */}
          <View style={styles.healthIndicatorsSection}>
            <Text style={styles.subsectionTitle}>Health Indicators</Text>
            
            <View style={styles.chartsGrid}>
              {/* Strain Level Distribution */}
              {strainChartData.some(d => d.value > 0) && (
                <View style={styles.chartHalf}>
                  <SimpleBarChart
                    data={strainChartData}
                    title="Strain Levels"
                  />
                </View>
              )}
              
              {/* Bristol Stool Types */}
              {bristolChartData.length > 0 && (
                <View style={styles.chartHalf}>
                  <SimpleBarChart
                    data={bristolChartData}
                    title="Bristol Types"
                  />
                </View>
              )}
            </View>
          </View>
        </View>

        {/* Health Insights */}
        {healthInsights.length > 0 && (
          <View style={styles.insightsContainer}>
            <Text style={styles.sectionTitle}>Personalized Insights</Text>
            {healthInsights.map((insight, index) => (
              <Animated.View 
                key={index} 
                style={[
                  styles.insightCard
                ]}
                testID={`insight-${index}`}
              >
                <View style={styles.insightHeader}>
                  <View style={[
                    styles.insightIcon,
                    { backgroundColor: 
                      (insight.type === 'success' ? COLORS.success :
                       insight.type === 'warning' ? COLORS.warning :
                       COLORS.info) + '20'
                    }
                  ]}>
                    <Lightbulb size={16} color={
                      insight.type === 'success' ? COLORS.success :
                      insight.type === 'warning' ? COLORS.warning :
                      COLORS.info
                    } />
                  </View>
                  <Text style={styles.insightTitle}>{insight.title}</Text>
                </View>
                <Text style={styles.insightMessage}>{insight.message}</Text>
                
                {/* Action button for insights */}
                {insight.type === 'warning' && (
                  <TouchableOpacity style={styles.insightActionButton}>
                    <Text style={styles.insightActionText}>Learn More</Text>
                  </TouchableOpacity>
                )}
              </Animated.View>
            ))}
            
            {/* Additional Recommendations */}
            <View style={styles.recommendationsContainer}>
              <Text style={styles.subsectionTitle}>Recommendations</Text>
              <View style={styles.recommendationCard}>
                <View style={styles.recommendationHeader}>
                  <LineChart size={18} color={COLORS.primary} />
                  <Text style={styles.recommendationTitle}>Track Consistently</Text>
                </View>
                <Text style={styles.recommendationText}>
                  Log your movements regularly to reveal more detailed patterns and get personalized insights.
                </Text>
              </View>
              
              <View style={styles.recommendationCard}>
                <View style={styles.recommendationHeader}>
                  <PieChart size={18} color={COLORS.secondary} />
                  <Text style={styles.recommendationTitle}>Diet Connection</Text>
                </View>
                <Text style={styles.recommendationText}>
                  Consider tracking your diet to identify connections between food and bowel health.
                </Text>
              </View>
            </View>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollView: {
    flex: 1,
  },
  header: {
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.xl,
    paddingBottom: SPACING.lg,
  },
  title: {
    fontSize: TYPOGRAPHY.fontSizes['3xl'],
    fontWeight: TYPOGRAPHY.fontWeights.bold,
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
  },
  subtitle: {
    fontSize: TYPOGRAPHY.fontSizes.base,
    color: COLORS.textSecondary,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: SPACING.xl,
  },
  emptyIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.xl,
  },
  emptyTitle: {
    fontSize: TYPOGRAPHY.fontSizes['2xl'],
    fontWeight: TYPOGRAPHY.fontWeights.bold,
    color: COLORS.textPrimary,
    marginBottom: SPACING.sm,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: TYPOGRAPHY.fontSizes.base,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: TYPOGRAPHY.lineHeights.relaxed * TYPOGRAPHY.fontSizes.base,
  },
  timeRangeContainer: {
    flexDirection: 'row',
    marginHorizontal: SPACING.xl,
    marginBottom: SPACING.xl,
    backgroundColor: COLORS.surfaceSecondary,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.xs,
  },
  timeRangeButton: {
    flex: 1,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    alignItems: 'center',
  },
  timeRangeButtonActive: {
    backgroundColor: COLORS.white,
    ...SHADOWS.sm,
  },
  timeRangeText: {
    fontSize: TYPOGRAPHY.fontSizes.sm,
    fontWeight: TYPOGRAPHY.fontWeights.medium,
    color: COLORS.textSecondary,
  },
  timeRangeTextActive: {
    color: COLORS.primary,
    fontWeight: TYPOGRAPHY.fontWeights.semibold,
  },
  sectionTitle: {
    fontSize: TYPOGRAPHY.fontSizes.xl,
    fontWeight: TYPOGRAPHY.fontWeights.semibold,
    color: COLORS.textPrimary,
    marginBottom: SPACING.lg,
    paddingHorizontal: SPACING.xl,
  },
  subsectionTitle: {
    fontSize: TYPOGRAPHY.fontSizes.lg,
    fontWeight: TYPOGRAPHY.fontWeights.semibold,
    color: COLORS.textPrimary,
    marginBottom: SPACING.md,
    marginTop: SPACING.xl,
  },
  keyMetricsContainer: {
    marginBottom: SPACING.xl,
  },
  metricsGrid: {
    paddingHorizontal: SPACING.lg,
  },
  healthIndicatorsContainer: {
    marginTop: SPACING.lg,
    marginBottom: SPACING.lg,
  },
  chartsGrid: {
    flexDirection: 'row',
    gap: SPACING.sm,
    paddingHorizontal: SPACING.xl,
    marginBottom: SPACING.md,
  },
  chartHalf: {
    flex: 1,
  },
  healthIndicatorsSection: {
    paddingHorizontal: SPACING.xl,
  },
  patternAnalysisContainer: {
    marginBottom: SPACING.xl,
  },
  summaryRow: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginBottom: SPACING.md,
  },
  analyticsCard: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.md,
    ...SHADOWS.sm,
    minWidth: 70,
    maxWidth: 85,
    overflow: 'hidden',
  },
  analyticsCardLarge: {
    minWidth: 80,
    maxWidth: 95,
  },
  cardContent: {
    padding: SPACING.xs,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  cardIcon: {
    width: 24,
    height: 24,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  trendIndicator: {
    width: 16,
    height: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardValue: {
    fontSize: TYPOGRAPHY.fontSizes.base,
    fontWeight: TYPOGRAPHY.fontWeights.bold,
    color: COLORS.textPrimary,
    marginBottom: 2,
  },
  cardValueLarge: {
    fontSize: TYPOGRAPHY.fontSizes.sm,
  },
  cardTitle: {
    fontSize: TYPOGRAPHY.fontSizes.xs,
    fontWeight: TYPOGRAPHY.fontWeights.medium,
    color: COLORS.textSecondary,
  },
  cardSubtitle: {
    fontSize: 10,
    color: COLORS.textTertiary,
    marginTop: 2,
  },
  chartsContainer: {
    paddingHorizontal: SPACING.xl,
    marginBottom: SPACING.xl,
  },
  chartContainer: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    ...SHADOWS.sm,
    flex: 1,
  },
  chartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  chartTitle: {
    fontSize: TYPOGRAPHY.fontSizes.sm,
    fontWeight: TYPOGRAPHY.fontWeights.semibold,
    color: COLORS.textPrimary,
  },
  chartLegend: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  chart: {
    alignItems: 'center',
  },
  chartBars: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'center',
    gap: SPACING.xs,
  },
  barContainer: {
    alignItems: 'center',
  },
  barWrapper: {
    height: 70,
    justifyContent: 'flex-end',
    marginBottom: SPACING.xs,
  },
  bar: {
    minHeight: 4,
  },
  barLabel: {
    fontSize: 10,
    color: COLORS.textTertiary,
    textAlign: 'center',
    maxWidth: 24,
  },
  barValueBubble: {
    position: 'absolute',
    top: -14,
    left: 0,
    right: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  barValueText: {
    fontSize: 9,
    fontWeight: TYPOGRAPHY.fontWeights.semibold,
    color: COLORS.textPrimary,
    backgroundColor: COLORS.white,
    paddingHorizontal: 3,
    paddingVertical: 1,
    borderRadius: 3,
    ...SHADOWS.sm,
  },
  barValueInside: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  barValueInsideText: {
    fontSize: 10,
    fontWeight: TYPOGRAPHY.fontWeights.bold,
    color: COLORS.white,
    textAlign: 'center',
  },
  insightsContainer: {
    paddingBottom: SPACING['2xl'],
  },
  recommendationsContainer: {
    paddingHorizontal: SPACING.xl,
  },
  insightCard: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
    ...SHADOWS.sm,
  },
  insightHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  insightIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.sm,
  },
  insightTitle: {
    fontSize: TYPOGRAPHY.fontSizes.base,
    fontWeight: TYPOGRAPHY.fontWeights.semibold,
    color: COLORS.textPrimary,
  },
  insightMessage: {
    fontSize: TYPOGRAPHY.fontSizes.sm,
    color: COLORS.textSecondary,
    lineHeight: TYPOGRAPHY.lineHeights.relaxed * TYPOGRAPHY.fontSizes.sm,
  },
  insightActionButton: {
    alignSelf: 'flex-start',
    marginTop: SPACING.md,
    paddingVertical: SPACING.xs,
    paddingHorizontal: SPACING.md,
    backgroundColor: COLORS.surfaceSecondary,
    borderRadius: BORDER_RADIUS.md,
  },
  insightActionText: {
    fontSize: TYPOGRAPHY.fontSizes.xs,
    fontWeight: TYPOGRAPHY.fontWeights.medium,
    color: COLORS.primary,
  },
  recommendationCard: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
    ...SHADOWS.sm,
  },
  recommendationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.sm,
    gap: SPACING.sm,
  },
  recommendationTitle: {
    fontSize: TYPOGRAPHY.fontSizes.base,
    fontWeight: TYPOGRAPHY.fontWeights.semibold,
    color: COLORS.textPrimary,
  },
  recommendationText: {
    fontSize: TYPOGRAPHY.fontSizes.sm,
    color: COLORS.textSecondary,
    lineHeight: TYPOGRAPHY.lineHeights.relaxed * TYPOGRAPHY.fontSizes.sm,
  },
});