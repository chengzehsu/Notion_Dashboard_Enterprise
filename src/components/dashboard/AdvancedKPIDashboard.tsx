/**
 * Advanced KPI Dashboard
 * Enterprise-grade business intelligence with predictive analytics
 */

'use client';

import React, { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TeslaMotion } from '@/components/animations/TeslaAnimationEngine';
import { CustomerValueMatrix } from '@/components/charts/CustomerValueMatrix';
import { useAccessibility } from '@/components/accessibility/TeslaAccessibilityProvider';
import { 
  advancedKPIEngine, 
  BusinessMetrics, 
  PredictiveInsights,
  StageConversionAnalysis,
  CustomerSegmentation 
} from '@/lib/advanced-kpi-engine';
import { ProcessedNotionData } from '@/lib/unified-notion-service';
import { TrendingUp, TrendingDown, Target, AlertTriangle, Zap, DollarSign } from 'lucide-react';

interface AdvancedKPIDashboardProps {
  data: {
    projects: ProcessedNotionData[];
    accounts: ProcessedNotionData[];
    activities: ProcessedNotionData[];
    contacts: ProcessedNotionData[];
    payments: ProcessedNotionData[];
  };
  loading?: boolean;
}

export function AdvancedKPIDashboard({ data, loading = false }: AdvancedKPIDashboardProps) {
  const { preferences, announceToScreenReader } = useAccessibility();

  const businessMetrics = useMemo(() => {
    if (!data.projects.length) return null;
    return advancedKPIEngine.calculateBusinessMetrics(data);
  }, [data]);

  const predictiveInsights = useMemo(() => {
    if (!data.projects.length) return null;
    return advancedKPIEngine.generatePredictiveInsights({
      projects: data.projects,
      accounts: data.accounts,
      activities: data.activities,
    });
  }, [data]);

  const stageAnalysis = useMemo(() => {
    if (!data.activities.length) return [];
    return advancedKPIEngine.analyzeStageConversion(data.activities);
  }, [data]);

  const customerSegmentation = useMemo(() => {
    if (!data.accounts.length || !data.projects.length) return null;
    return advancedKPIEngine.segmentCustomers(data.accounts, data.projects);
  }, [data]);

  const handleMetricFocus = (metric: string, value: any) => {
    if (preferences.screenReader) {
      announceToScreenReader(`${metric}: ${value}`);
    }
  };

  if (loading || !businessMetrics || !predictiveInsights || !customerSegmentation) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="h-4 bg-muted rounded mb-2" />
                <div className="h-8 bg-muted rounded mb-2" />
                <div className="h-3 bg-muted rounded w-1/2" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Core KPI Metrics */}
      <TeslaMotion variant="teslaEntrance">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Total Revenue */}
          <TeslaMotion variant="teslaCard">
            <Card 
              className="tesla-card cursor-pointer group"
              tabIndex={0}
              role="button"
              aria-label={`Total Revenue: ${businessMetrics.totalRevenue.toLocaleString()} dollars`}
              onFocus={() => handleMetricFocus('Total Revenue', `$${businessMetrics.totalRevenue.toLocaleString()}`)}
            >
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Total Revenue</p>
                    <p className="text-2xl font-bold text-tesla-neon-green">
                      ${businessMetrics.totalRevenue.toLocaleString()}
                    </p>
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                      {businessMetrics.trendDirection === 'up' ? (
                        <TrendingUp className="w-3 h-3 text-tesla-neon-green" />
                      ) : businessMetrics.trendDirection === 'down' ? (
                        <TrendingDown className="w-3 h-3 text-red-500" />
                      ) : null}
                      {businessMetrics.trendDirection} trend
                    </p>
                  </div>
                  <DollarSign className="w-8 h-8 text-tesla-neon-green opacity-80" />
                </div>
              </CardContent>
            </Card>
          </TeslaMotion>

          {/* Projected Revenue */}
          <TeslaMotion variant="teslaCard">
            <Card 
              className="tesla-card cursor-pointer group"
              tabIndex={0}
              role="button"
              aria-label={`Projected Revenue: ${businessMetrics.projectedRevenue.toLocaleString()} dollars`}
              onFocus={() => handleMetricFocus('Projected Revenue', `$${businessMetrics.projectedRevenue.toLocaleString()}`)}
            >
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Projected Revenue</p>
                    <p className="text-2xl font-bold text-tesla-electric-blue">
                      ${businessMetrics.projectedRevenue.toLocaleString()}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {Math.round(businessMetrics.forecastAccuracy * 100)}% accuracy
                    </p>
                  </div>
                  <Target className="w-8 h-8 text-tesla-electric-blue opacity-80" />
                </div>
              </CardContent>
            </Card>
          </TeslaMotion>

          {/* Conversion Rate */}
          <TeslaMotion variant="teslaCard">
            <Card 
              className="tesla-card cursor-pointer group"
              tabIndex={0}
              role="button"
              aria-label={`Conversion Rate: ${(businessMetrics.conversionRate * 100).toFixed(1)} percent`}
              onFocus={() => handleMetricFocus('Conversion Rate', `${(businessMetrics.conversionRate * 100).toFixed(1)}%`)}
            >
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Conversion Rate</p>
                    <p className="text-2xl font-bold text-tesla-energy-orange">
                      {(businessMetrics.conversionRate * 100).toFixed(1)}%
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Risk Score: {Math.round(businessMetrics.riskScore * 100)}%
                    </p>
                  </div>
                  <Zap className="w-8 h-8 text-tesla-energy-orange opacity-80" />
                </div>
              </CardContent>
            </Card>
          </TeslaMotion>

          {/* Customer Lifetime Value */}
          <TeslaMotion variant="teslaCard">
            <Card 
              className="tesla-card cursor-pointer group"
              tabIndex={0}
              role="button"
              aria-label={`Customer Lifetime Value: ${businessMetrics.customerLifetimeValue.toLocaleString()} dollars`}
              onFocus={() => handleMetricFocus('Customer Lifetime Value', `$${businessMetrics.customerLifetimeValue.toLocaleString()}`)}
            >
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Customer LTV</p>
                    <p className="text-2xl font-bold text-foreground">
                      ${businessMetrics.customerLifetimeValue.toLocaleString()}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      CAC: ${businessMetrics.customerAcquisitionCost.toLocaleString()}
                    </p>
                  </div>
                  <Target className="w-8 h-8 text-muted-foreground opacity-80" />
                </div>
              </CardContent>
            </Card>
          </TeslaMotion>
        </div>
      </TeslaMotion>

      {/* Customer Value Matrix */}
      <CustomerValueMatrix 
        data={customerSegmentation}
        loading={loading}
        className="col-span-full"
      />

      {/* Predictive Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Next Quarter Prediction */}
        <TeslaMotion variant="teslaCard">
          <Card className="tesla-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-tesla-electric-blue" />
                Next Quarter Forecast
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-muted-foreground">Predicted Revenue</span>
                    <span className="font-semibold">
                      ${predictiveInsights.nextQuarterRevenue.predicted.toLocaleString()}
                    </span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div 
                      className="bg-tesla-electric-blue h-2 rounded-full transition-all duration-1000"
                      style={{ width: `${predictiveInsights.nextQuarterRevenue.confidence * 100}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-xs text-muted-foreground mt-1">
                    <span>
                      Min: ${predictiveInsights.nextQuarterRevenue.range.min.toLocaleString()}
                    </span>
                    <span>
                      {Math.round(predictiveInsights.nextQuarterRevenue.confidence * 100)}% confidence
                    </span>
                    <span>
                      Max: ${predictiveInsights.nextQuarterRevenue.range.max.toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TeslaMotion>

        {/* Churn Risk Assessment */}
        <TeslaMotion variant="teslaCard">
          <Card className="tesla-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-tesla-energy-orange" />
                Customer Churn Risk
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-red-500">High Risk</span>
                  <span className="font-semibold text-red-500">
                    {predictiveInsights.customerChurnRisk.highRisk.length}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-tesla-energy-orange">Medium Risk</span>
                  <span className="font-semibold text-tesla-energy-orange">
                    {predictiveInsights.customerChurnRisk.mediumRisk.length}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-tesla-neon-green">Low Risk</span>
                  <span className="font-semibold text-tesla-neon-green">
                    {predictiveInsights.customerChurnRisk.lowRisk.length}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </TeslaMotion>
      </div>

      {/* Stage Conversion Analysis */}
      <TeslaMotion variant="teslaCard">
        <Card className="tesla-card">
          <CardHeader>
            <CardTitle>Sales Funnel Performance</CardTitle>
            <p className="text-sm text-muted-foreground">
              8-stage conversion analysis with bottleneck identification
            </p>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {stageAnalysis.map((stage, index) => (
                <div key={stage.stage} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{stage.stage}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-sm">
                        {Math.round(stage.currentRate * 100)}%
                      </span>
                      {stage.bottleneck && (
                        <AlertTriangle className="w-4 h-4 text-red-500" />
                      )}
                    </div>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full transition-all duration-1000 ${
                        stage.bottleneck ? 'bg-red-500' : 'bg-tesla-neon-green'
                      }`}
                      style={{ 
                        width: `${stage.currentRate * 100}%`,
                        animationDelay: `${index * 0.1}s`
                      }}
                    />
                  </div>
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>Benchmark: {Math.round(stage.benchmarkRate * 100)}%</span>
                    <span>Efficiency: {Math.round(stage.efficiency * 100)}%</span>
                    <span>Avg. Time: {stage.timeSpent}d</span>
                  </div>
                  {stage.recommendations.length > 0 && stage.bottleneck && (
                    <div className="mt-2 p-2 bg-red-50 dark:bg-red-950/20 rounded border-l-2 border-red-500">
                      <p className="text-xs text-red-700 dark:text-red-300">
                        {stage.recommendations[0]}
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </TeslaMotion>

      {/* Resource Optimization */}
      {predictiveInsights.resourceOptimization.recommendations.length > 0 && (
        <TeslaMotion variant="teslaCard">
          <Card className="tesla-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="w-5 h-5 text-tesla-electric-blue" />
                AI Recommendations
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                Impact Score: {Math.round(predictiveInsights.resourceOptimization.impactScore * 100)}%
              </p>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {predictiveInsights.resourceOptimization.recommendations.map((recommendation, index) => (
                  <div key={index} className="flex items-start gap-3 p-3 bg-tesla-electric-blue/5 rounded-lg border border-tesla-electric-blue/20">
                    <div className="w-6 h-6 bg-tesla-electric-blue/20 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-xs font-bold text-tesla-electric-blue">
                        {index + 1}
                      </span>
                    </div>
                    <p className="text-sm text-foreground">{recommendation}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TeslaMotion>
      )}

      {/* Screen Reader Summary */}
      <div className="sr-only">
        Advanced KPI Dashboard summary: Total revenue ${businessMetrics.totalRevenue.toLocaleString()}, 
        projected revenue ${businessMetrics.projectedRevenue.toLocaleString()}, 
        conversion rate {(businessMetrics.conversionRate * 100).toFixed(1)}%, 
        with {predictiveInsights.customerChurnRisk.highRisk.length} high-risk customers identified.
      </div>
    </div>
  );
}