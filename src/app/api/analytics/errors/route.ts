import { NextRequest, NextResponse } from 'next/server';

interface ErrorData {
  message: string;
  source: string;
  line: number;
  timestamp: number;
  userAgent: string;
  url: string;
  session?: string;
}

// In-memory storage for errors (in production, use database or error tracking service)
const errorsStore: ErrorData[] = [];
const MAX_ERRORS = 1000; // Keep last 1k errors

export async function POST(request: NextRequest) {
  try {
    const errorData: ErrorData = await request.json();
    
    // Validate error data
    if (!errorData.message || !errorData.timestamp) {
      return NextResponse.json(
        { error: 'Invalid error data' },
        { status: 400 }
      );
    }

    // Store error with server timestamp
    errorsStore.push({
      ...errorData,
      timestamp: Date.now(),
    });

    // Keep only recent errors
    if (errorsStore.length > MAX_ERRORS) {
      errorsStore.splice(0, errorsStore.length - MAX_ERRORS);
    }

    // Log critical errors
    if (isCriticalError(errorData.message)) {
      console.error('CRITICAL ERROR in Tesla Dashboard:', errorData);
      
      // In production, send to alerting system
      await sendCriticalAlert(errorData);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error storing error data:', error);
    return NextResponse.json(
      { error: 'Failed to store error' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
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
    
    // Filter errors
    let filteredErrors = errorsStore.filter(e => e.timestamp >= startTime);
    
    if (session) {
      filteredErrors = filteredErrors.filter(e => e.session === session);
    }
    
    // Aggregate error statistics
    const stats = calculateErrorStats(filteredErrors);
    
    return NextResponse.json({
      errors: filteredErrors.slice(-50), // Return last 50 errors
      stats,
      count: filteredErrors.length,
      timeRange,
    });
  } catch (error) {
    console.error('Error retrieving error data:', error);
    return NextResponse.json(
      { error: 'Failed to retrieve errors' },
      { status: 500 }
    );
  }
}

function isCriticalError(message: string): boolean {
  const criticalPatterns = [
    'ChunkLoadError',
    'Network Error',
    'Database connection failed',
    'Notion API unauthorized',
    'Tesla animation crash',
    'Memory leak detected'
  ];
  
  return criticalPatterns.some(pattern => 
    message.toLowerCase().includes(pattern.toLowerCase())
  );
}

async function sendCriticalAlert(errorData: ErrorData): Promise<void> {
  // In production, integrate with Slack, PagerDuty, or other alerting systems
  console.log('🚨 CRITICAL ALERT: Tesla Dashboard Error', {
    message: errorData.message,
    url: errorData.url,
    timestamp: new Date(errorData.timestamp).toISOString(),
  });
  
  // Example Slack webhook integration
  try {
    if (process.env.SLACK_WEBHOOK_URL) {
      await fetch(process.env.SLACK_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: `🚨 Tesla Dashboard Critical Error`,
          attachments: [{
            color: 'danger',
            fields: [
              { title: 'Error', value: errorData.message, short: false },
              { title: 'URL', value: errorData.url, short: true },
              { title: 'Source', value: `${errorData.source}:${errorData.line}`, short: true },
              { title: 'Time', value: new Date(errorData.timestamp).toISOString(), short: true },
            ],
          }],
        }),
      });
    }
  } catch (alertError) {
    console.error('Failed to send critical alert:', alertError);
  }
}

function calculateErrorStats(errors: ErrorData[]) {
  if (errors.length === 0) {
    return {
      totalErrors: 0,
      errorRate: 0,
      topErrors: [],
      errorsBySource: {},
    };
  }
  
  // Group by error message
  const errorGroups = errors.reduce((acc, error) => {
    const key = error.message.substring(0, 100); // Truncate for grouping
    if (!acc[key]) {
      acc[key] = { count: 0, latestTime: 0 };
    }
    acc[key].count++;
    acc[key].latestTime = Math.max(acc[key].latestTime, error.timestamp);
    return acc;
  }, {} as Record<string, { count: number; latestTime: number }>);
  
  // Get top errors
  const topErrors = Object.entries(errorGroups)
    .sort(([, a], [, b]) => b.count - a.count)
    .slice(0, 10)
    .map(([message, data]) => ({ message, ...data }));
  
  // Group by source
  const errorsBySource = errors.reduce((acc, error) => {
    const source = error.source || 'unknown';
    acc[source] = (acc[source] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  
  return {
    totalErrors: errors.length,
    errorRate: errors.length / Math.max(1, errors.length), // Simplified calculation
    topErrors,
    errorsBySource,
  };
}