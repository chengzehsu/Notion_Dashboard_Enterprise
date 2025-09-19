import { NextRequest, NextResponse } from 'next/server';

interface MetricData {
  metric: string;
  value: number;
  timestamp: number;
  session: string;
}

// In-memory storage for metrics (in production, use Redis or database)
const metricsStore: MetricData[] = [];
const MAX_METRICS = 10000; // Keep last 10k metrics

export async function POST(request: NextRequest) {
  try {
    const data: MetricData = await request.json();
    
    // Validate metric data
    if (!data.metric || typeof data.value !== 'number' || !data.timestamp || !data.session) {
      return NextResponse.json(
        { error: 'Invalid metric data' },
        { status: 400 }
      );
    }

    // Store metric
    metricsStore.push({
      ...data,
      timestamp: Date.now(), // Use server timestamp
    });

    // Keep only recent metrics
    if (metricsStore.length > MAX_METRICS) {
      metricsStore.splice(0, metricsStore.length - MAX_METRICS);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error storing metric:', error);
    return NextResponse.json(
      { error: 'Failed to store metric' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const metric = searchParams.get('metric');
    const timeRange = searchParams.get('timeRange') || '1h';
    const session = searchParams.get('session');
    
    // Calculate time filter
    const now = Date.now();
    const timeRangeMs = {
      '1h': 60 * 60 * 1000,
      '24h': 24 * 60 * 60 * 1000,
      '7d': 7 * 24 * 60 * 60 * 1000,
    }[timeRange] || 60 * 60 * 1000;
    
    const startTime = now - timeRangeMs;
    
    // Filter metrics
    let filteredMetrics = metricsStore.filter(m => m.timestamp >= startTime);
    
    if (metric) {
      filteredMetrics = filteredMetrics.filter(m => m.metric === metric);
    }
    
    if (session) {
      filteredMetrics = filteredMetrics.filter(m => m.session === session);
    }
    
    // Aggregate metrics
    const aggregated = aggregateMetrics(filteredMetrics);
    
    return NextResponse.json({
      metrics: aggregated,
      count: filteredMetrics.length,
      timeRange,
    });
  } catch (error) {
    console.error('Error retrieving metrics:', error);
    return NextResponse.json(
      { error: 'Failed to retrieve metrics' },
      { status: 500 }
    );
  }
}

function aggregateMetrics(metrics: MetricData[]) {
  const grouped = metrics.reduce((acc, metric) => {
    if (!acc[metric.metric]) {
      acc[metric.metric] = [];
    }
    acc[metric.metric].push(metric.value);
    return acc;
  }, {} as Record<string, number[]>);
  
  const aggregated = Object.entries(grouped).map(([metricName, values]) => ({
    metric: metricName,
    count: values.length,
    average: values.reduce((sum, val) => sum + val, 0) / values.length,
    min: Math.min(...values),
    max: Math.max(...values),
    latest: values[values.length - 1],
  }));
  
  return aggregated;
}