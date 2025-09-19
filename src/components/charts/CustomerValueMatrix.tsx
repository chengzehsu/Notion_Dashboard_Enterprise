/**
 * Customer Value Matrix Component
 * Strategic quadrant classification with Tesla styling and accessibility
 */

'use client';

import React, { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TeslaMotion } from '@/components/animations/TeslaAnimationEngine';
import { useAccessibility } from '@/components/accessibility/TeslaAccessibilityProvider';
import { CustomerSegmentation, CustomerSegment } from '@/lib/advanced-kpi-engine';

interface CustomerValueMatrixProps {
  data: CustomerSegmentation;
  loading?: boolean;
  className?: string;
}

const QuadrantConfig = {
  strategic: {
    title: '策略客戶',
    subtitle: 'High Value × High Opportunity',
    color: 'hsl(var(--tesla-neon-green))',
    bgColor: 'hsl(var(--tesla-neon-green) / 0.1)',
    borderColor: 'hsl(var(--tesla-neon-green) / 0.3)',
    position: { x: 75, y: 25 }, // Top right
    priority: 'critical',
  },
  development: {
    title: '開發客戶',
    subtitle: 'Low Value × High Opportunity',
    color: 'hsl(var(--tesla-electric-blue))',
    bgColor: 'hsl(var(--tesla-electric-blue) / 0.1)',
    borderColor: 'hsl(var(--tesla-electric-blue) / 0.3)',
    position: { x: 25, y: 25 }, // Top left
    priority: 'high',
  },
  maintenance: {
    title: '維護客戶',
    subtitle: 'High Value × Low Opportunity',
    color: 'hsl(var(--tesla-energy-orange))',
    bgColor: 'hsl(var(--tesla-energy-orange) / 0.1)',
    borderColor: 'hsl(var(--tesla-energy-orange) / 0.3)',
    position: { x: 75, y: 75 }, // Bottom right
    priority: 'medium',
  },
  monitor: {
    title: '監控客戶',
    subtitle: 'Low Value × Low Opportunity',
    color: 'hsl(var(--muted-foreground))',
    bgColor: 'hsl(var(--muted) / 0.5)',
    borderColor: 'hsl(var(--border))',
    position: { x: 25, y: 75 }, // Bottom left
    priority: 'low',
  },
};

export function CustomerValueMatrix({ 
  data, 
  loading = false, 
  className = '' 
}: CustomerValueMatrixProps) {
  const { preferences, announceToScreenReader } = useAccessibility();

  const matrixData = useMemo(() => {
    if (!data) return [];

    return Object.entries(data).map(([segment, segmentData]) => {
      const config = QuadrantConfig[segment as keyof typeof QuadrantConfig];
      return {
        segment: segment as keyof CustomerSegmentation,
        config,
        data: segmentData,
        size: Math.max(20, Math.min(80, segmentData.count * 5)), // Dynamic sizing
      };
    });
  }, [data]);

  const handleQuadrantFocus = (segment: string, segmentData: CustomerSegment) => {
    if (preferences.screenReader) {
      announceToScreenReader(
        `${QuadrantConfig[segment as keyof typeof QuadrantConfig].title}: ${segmentData.count} customers, total value ${segmentData.totalValue.toLocaleString()} dollars`
      );
    }
  };

  if (loading) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <div className="w-4 h-4 bg-tesla-electric-blue animate-pulse rounded" />
            Customer Value Matrix
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="relative h-96 bg-muted/20 animate-pulse rounded-lg" />
        </CardContent>
      </Card>
    );
  }

  return (
    <TeslaMotion variant="teslaCard" className={className}>
      <Card className="tesla-card">
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-foreground">
            Customer Value Matrix
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Strategic customer segmentation based on value and opportunity
          </p>
        </CardHeader>
        <CardContent>
          {/* Matrix Container */}
          <div className="relative h-96 border border-border rounded-lg bg-background overflow-hidden">
            {/* Axis Labels */}
            <div className="absolute top-2 left-1/2 transform -translate-x-1/2 text-xs font-medium text-muted-foreground">
              High Opportunity
            </div>
            <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 text-xs font-medium text-muted-foreground">
              Low Opportunity
            </div>
            <div className="absolute left-2 top-1/2 transform -translate-y-1/2 -rotate-90 text-xs font-medium text-muted-foreground">
              High Value
            </div>
            <div className="absolute right-2 top-1/2 transform -translate-y-1/2 rotate-90 text-xs font-medium text-muted-foreground">
              Low Value
            </div>

            {/* Grid Lines */}
            <svg className="absolute inset-0 w-full h-full">
              <defs>
                <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
                  <path 
                    d="M 20 0 L 0 0 0 20" 
                    fill="none" 
                    stroke="hsl(var(--border))" 
                    strokeWidth="0.5"
                    opacity="0.3"
                  />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#grid)" />
              
              {/* Center lines */}
              <line 
                x1="50%" y1="0" x2="50%" y2="100%" 
                stroke="hsl(var(--border))" 
                strokeWidth="1"
                opacity="0.6"
              />
              <line 
                x1="0" y1="50%" x2="100%" y2="50%" 
                stroke="hsl(var(--border))" 
                strokeWidth="1"
                opacity="0.6"
              />
            </svg>

            {/* Customer Segments */}
            {matrixData.map(({ segment, config, data: segmentData, size }, index) => (
              <TeslaMotion
                key={segment}
                variant="teslaCard"
              >
                <div
                  className="absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer group"
                  style={{
                    left: `${config.position.x}%`,
                    top: `${config.position.y}%`,
                    width: `${size}px`,
                    height: `${size}px`,
                  }}
                  role="button"
                  tabIndex={0}
                  aria-label={`${config.title}: ${segmentData.count} customers, ${segmentData.totalValue.toLocaleString()} total value`}
                  onFocus={() => handleQuadrantFocus(segment, segmentData)}
                  onMouseEnter={() => handleQuadrantFocus(segment, segmentData)}
                >
                  {/* Quadrant Bubble */}
                  <div
                    className="w-full h-full rounded-full border-2 transition-all duration-300 group-hover:scale-110 group-focus:scale-110"
                    style={{
                      backgroundColor: config.bgColor,
                      borderColor: config.borderColor,
                      boxShadow: preferences.reduceMotion 
                        ? 'none' 
                        : `0 0 20px ${config.color}33`,
                    }}
                  >
                    {/* Customer Count */}
                    <div className="flex items-center justify-center h-full">
                      <span 
                        className="text-lg font-bold"
                        style={{ color: config.color }}
                      >
                        {segmentData.count}
                      </span>
                    </div>
                  </div>

                  {/* Tooltip */}
                  <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 opacity-0 group-hover:opacity-100 group-focus:opacity-100 transition-opacity duration-200 pointer-events-none">
                    <div className="bg-tesla-deep-space text-white px-3 py-2 rounded-lg text-xs whitespace-nowrap shadow-lg border border-tesla-electric-blue/30">
                      <div className="font-semibold">{config.title}</div>
                      <div className="text-tesla-electric-blue text-xs">{config.subtitle}</div>
                      <div className="mt-1 space-y-1">
                        <div>客戶數: {segmentData.count}</div>
                        <div>總價值: ${segmentData.totalValue.toLocaleString()}</div>
                        <div>平均價值: ${segmentData.averageValue.toLocaleString()}</div>
                        <div>轉換率: {(segmentData.conversionRate * 100).toFixed(1)}%</div>
                      </div>
                      {/* Tooltip arrow */}
                      <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-tesla-deep-space" />
                    </div>
                  </div>
                </div>
              </TeslaMotion>
            ))}
          </div>

          {/* Legend */}
          <div className="mt-6 grid grid-cols-2 gap-4">
            {Object.entries(QuadrantConfig).map(([key, config]) => {
              const segmentData = data[key as keyof CustomerSegmentation];
              return (
                <div 
                  key={key}
                  className="flex items-center gap-3 p-3 rounded-lg border"
                  style={{
                    backgroundColor: config.bgColor,
                    borderColor: config.borderColor,
                  }}
                >
                  <div
                    className="w-4 h-4 rounded-full border-2"
                    style={{
                      backgroundColor: config.color,
                      borderColor: config.color,
                    }}
                  />
                  <div className="flex-1">
                    <div className="font-medium text-sm" style={{ color: config.color }}>
                      {config.title}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {segmentData.count} customers • ${segmentData.totalValue.toLocaleString()}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Strategic Recommendations */}
          <div className="mt-6 p-4 bg-muted/50 rounded-lg">
            <h4 className="font-medium text-sm mb-3 text-foreground">Strategic Focus Areas</h4>
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs">
                <div className="w-2 h-2 rounded-full bg-tesla-neon-green" />
                <span>
                  <strong>策略客戶:</strong> 優先投資，深化關係，增加錢包佔有率
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <div className="w-2 h-2 rounded-full bg-tesla-electric-blue" />
                <span>
                  <strong>開發客戶:</strong> 積極培養，提升價值，轉為策略客戶
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <div className="w-2 h-2 rounded-full bg-tesla-energy-orange" />
                <span>
                  <strong>維護客戶:</strong> 穩定服務，維持滿意度，防止流失
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <div className="w-2 h-2 rounded-full bg-muted-foreground" />
                <span>
                  <strong>監控客戶:</strong> 最低成本維護，評估退出可能性
                </span>
              </div>
            </div>
          </div>

          {/* Screen Reader Summary */}
          <div className="sr-only">
            Customer value matrix showing {Object.values(data).reduce((sum, segment) => sum + segment.count, 0)} total customers across four strategic quadrants:
            Strategic customers ({data.strategic.count}), Development customers ({data.development.count}), 
            Maintenance customers ({data.maintenance.count}), and Monitor customers ({data.monitor.count}).
          </div>
        </CardContent>
      </Card>
    </TeslaMotion>
  );
}