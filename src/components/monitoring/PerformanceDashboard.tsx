'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { usePerformanceMonitoring } from '@/lib/monitoring';

interface MetricData {
  metric: string;
  count: number;
  average: number;
  min: number;
  max: number;
  latest: number;
}

interface HealthCheckData {
  status: string;
  timestamp: string;
  checks: {
    database: { status: string; responseTime: number };
    memory: { status: string; usage: number };
    uptime: { status: string; uptime: number };
  };
}

export function PerformanceDashboard() {
  const [metrics, setMetrics] = useState<MetricData[]>([]);
  const [health, setHealth] = useState<HealthCheckData | null>(null);
  const [alerts, setAlerts] = useState<string[]>([]);
  const monitoring = usePerformanceMonitoring();

  useEffect(() => {
    // Fetch initial data
    fetchMetrics();
    fetchHealth();
    
    // Set up alert monitoring
    monitoring.onAlert((metric, value, threshold) => {
      const alertMessage = `${metric}: ${value.toFixed(2)} exceeded threshold ${threshold}`;
      setAlerts(prev => [...prev.slice(-4), alertMessage]); // Keep last 5 alerts
    });
    
    // Set up periodic updates
    const interval = setInterval(() => {
      fetchMetrics();
      fetchHealth();
    }, 30000); // Update every 30 seconds
    
    return () => clearInterval(interval);
  }, []);

  const fetchMetrics = async () => {
    try {
      const response = await fetch('/api/analytics/metrics?timeRange=1h');
      const data = await response.json();
      setMetrics(data.metrics || []);
    } catch (error) {
      console.error('Failed to fetch metrics:', error);
    }
  };

  const fetchHealth = async () => {
    try {
      const response = await fetch('/api/health');
      const data = await response.json();
      setHealth(data);
    } catch (error) {
      console.error('Failed to fetch health data:', error);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'healthy': return 'bg-tesla-neon-green text-white';
      case 'warning':
      case 'degraded': return 'bg-tesla-energy-orange text-white';
      case 'critical':
      case 'unhealthy': return 'bg-red-500 text-white';
      default: return 'bg-gray-500 text-white';
    }
  };

  const healthScore = monitoring.getHealthScore();
  const performanceSummary = monitoring.getPerformanceSummary();

  return (
    <div className="tesla-performance-dashboard space-y-6">
      {/* Health Score Overview */}
      <Card className="tesla-card tesla-glow">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            Tesla Dashboard Health Score
            <Badge className={healthScore >= 90 ? 'bg-tesla-neon-green' : 
                            healthScore >= 70 ? 'bg-tesla-energy-orange' : 'bg-red-500'}>
              {healthScore.toFixed(0)}/100
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {health && Object.entries(health.checks).map(([key, check]) => (
              <div key={key} className="flex items-center justify-between p-3 bg-gray-900 rounded-lg">
                <span className="capitalize">{key}</span>
                <Badge className={getStatusColor(check.status)}>
                  {check.status}
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Core Performance Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Dashboard Load"
          value={performanceSummary.dashboardLoadTime}
          unit="ms"
          threshold={2000}
          format="duration"
        />
        <MetricCard
          title="API Response"
          value={performanceSummary.notionApiResponseTime}
          unit="ms"
          threshold={1500}
          format="duration"
        />
        <MetricCard
          title="Cache Hit Rate"
          value={performanceSummary.cacheHitRate * 100}
          unit="%"
          threshold={80}
          format="percentage"
          inverse={true}
        />
        <MetricCard
          title="Error Rate"
          value={performanceSummary.errorRate * 100}
          unit="%"
          threshold={5}
          format="percentage"
        />
      </div>

      {/* Detailed Metrics */}
      <Card className="tesla-card">
        <CardHeader>
          <CardTitle>Detailed Performance Metrics (Last Hour)</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {metrics.map((metric) => (
              <div key={metric.metric} className="grid grid-cols-2 md:grid-cols-6 gap-2 p-3 bg-gray-900 rounded-lg">
                <div className="font-medium capitalize">{metric.metric.replace(/([A-Z])/g, ' $1')}</div>
                <div>Count: {metric.count}</div>
                <div>Avg: {metric.average.toFixed(2)}</div>
                <div>Min: {metric.min.toFixed(2)}</div>
                <div>Max: {metric.max.toFixed(2)}</div>
                <div>Latest: {metric.latest.toFixed(2)}</div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Recent Alerts */}
      {alerts.length > 0 && (
        <Card className="tesla-card border-tesla-energy-orange">
          <CardHeader>
            <CardTitle className="text-tesla-energy-orange">Recent Performance Alerts</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {alerts.map((alert, index) => (
                <div key={index} className="p-2 bg-red-900 text-red-200 rounded text-sm">
                  {alert}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

interface MetricCardProps {
  title: string;
  value: number;
  unit: string;
  threshold: number;
  format: 'duration' | 'percentage' | 'number';
  inverse?: boolean; // For metrics where lower is better
}

function MetricCard({ title, value, unit, threshold, format, inverse = false }: MetricCardProps) {
  const formatValue = (val: number) => {
    switch (format) {
      case 'duration':
        return val < 1000 ? `${val.toFixed(0)}` : `${(val / 1000).toFixed(1)}s`;
      case 'percentage':
        return val.toFixed(1);
      default:
        return val.toFixed(2);
    }
  };

  const isGood = inverse ? value >= threshold : value <= threshold;
  const statusColor = isGood ? 'tesla-neon-green' : 'tesla-energy-orange';

  return (
    <Card className="tesla-card">
      <CardContent className="p-4">
        <div className="text-sm text-gray-400 mb-1">{title}</div>
        <div className={`text-2xl font-bold text-${statusColor}`}>
          {formatValue(value)} {format !== 'duration' && unit}
        </div>
        <div className="text-xs text-gray-500 mt-1">
          Threshold: {threshold}{unit}
        </div>
      </CardContent>
    </Card>
  );
}