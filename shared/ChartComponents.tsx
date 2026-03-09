/**
 * SYNAPSE CORE - Chart Components
 * Scientific Research Laboratory Management Platform
 * 
 * Recharts wrappers with SYNAPSE CORE styling
 */

import React from 'react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  ReferenceLine,
} from 'recharts';
import { classNames } from './utils';

// ============================================================================
// TYPES
// ============================================================================

export interface ChartDataPoint {
  [key: string]: string | number | Date;
}

export interface ChartSeries {
  key: string;
  name: string;
  color?: string;
  type?: 'monotone' | 'linear' | 'step';
}

export interface BaseChartProps {
  /** Chart data array */
  data: ChartDataPoint[];
  /** Chart height in pixels */
  height?: number;
  /** Additional CSS classes */
  className?: string;
  /** Loading state */
  loading?: boolean;
  /** Empty state message */
  emptyMessage?: string;
}

// ============================================================================
// THEME CONSTANTS
// ============================================================================

const CHART_THEME = {
  colors: {
    primary: '#00F0FF',
    secondary: '#8B5CF6',
    tertiary: '#FF006E',
    success: '#10B981',
    warning: '#F59E0B',
    error: '#EF4444',
    grid: 'rgba(255, 255, 255, 0.05)',
    text: '#A1A1AA',
    textSecondary: '#71717A',
  },
  fontFamily: "'Inter', sans-serif",
  fontSize: 12,
};

// ============================================================================
// CUSTOM TOOLTIP
// ============================================================================

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    name: string;
    value: number;
    color: string;
    dataKey: string;
  }>;
  label?: string;
}

const CustomTooltip: React.FC<CustomTooltipProps> = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[#1A1A24] border border-white/10 rounded-lg p-3 shadow-xl">
        <p className="text-sm text-[#A1A1AA] mb-2">{label}</p>
        {payload.map((entry, index) => (
          <div key={index} className="flex items-center gap-2 text-sm">
            <span
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: entry.color }}
            />
            <span className="text-white">{entry.name}:</span>
            <span className="text-[#00F0FF] font-medium">
              {typeof entry.value === 'number' ? entry.value.toLocaleString() : entry.value}
            </span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

// ============================================================================
// LOADING SKELETON
// ============================================================================

const ChartSkeleton: React.FC<{ height: number }> = ({ height }) => (
  <div
    className="w-full flex items-center justify-center"
    style={{ height }}
  >
    <div className="animate-pulse flex flex-col items-center gap-4">
      <div className="w-full h-full bg-white/5 rounded-lg" style={{ height: height - 40 }} />
    </div>
  </div>
);

// ============================================================================
// EMPTY STATE
// ============================================================================

const EmptyState: React.FC<{ height: number; message: string }> = ({ height, message }) => (
  <div
    className="w-full flex items-center justify-center"
    style={{ height }}
  >
    <div className="text-center">
      <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-white/5 flex items-center justify-center">
        <svg
          className="w-8 h-8 text-[#71717A]"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
          />
        </svg>
      </div>
      <p className="text-[#71717A] text-sm">{message}</p>
    </div>
  </div>
);

// ============================================================================
// LINE CHART COMPONENT
// ============================================================================

export interface LineChartProps extends BaseChartProps {
  /** Data key for X axis */
  xKey: string;
  /** Series configuration */
  series: ChartSeries[];
  /** Show gradient fill under lines */
  showGradient?: boolean;
  /** Show dots on data points */
  showDots?: boolean;
  /** Y axis domain */
  yDomain?: [number | 'auto', number | 'auto'];
  /** Reference line value */
  referenceLine?: number;
}

export const LineChartComponent: React.FC<LineChartProps> = ({
  data,
  xKey,
  series,
  height = 300,
  showGradient = true,
  showDots = true,
  yDomain = [0, 'auto'],
  referenceLine,
  loading = false,
  emptyMessage = 'No data available',
  className,
}) => {
  if (loading) return <ChartSkeleton height={height} />;
  if (!data || data.length === 0) return <EmptyState height={height} message={emptyMessage} />;

  return (
    <div className={classNames('w-full', className)}>
      <ResponsiveContainer width="100%" height={height}>
        <LineChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <defs>
            {series.map((s, index) => (
              <linearGradient
                key={`gradient-${s.key}`}
                id={`gradient-${s.key}`}
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop
                  offset="5%"
                  stopColor={s.color || CHART_THEME.colors.primary}
                  stopOpacity={0.3}
                />
                <stop
                  offset="95%"
                  stopColor={s.color || CHART_THEME.colors.primary}
                  stopOpacity={0}
                />
              </linearGradient>
            ))}
          </defs>
          <CartesianGrid
            strokeDasharray="3 3"
            stroke={CHART_THEME.colors.grid}
            vertical={false}
          />
          <XAxis
            dataKey={xKey}
            stroke={CHART_THEME.colors.textSecondary}
            fontSize={CHART_THEME.fontSize}
            tickLine={false}
            axisLine={{ stroke: CHART_THEME.colors.grid }}
          />
          <YAxis
            stroke={CHART_THEME.colors.textSecondary}
            fontSize={CHART_THEME.fontSize}
            tickLine={false}
            axisLine={false}
            domain={yDomain}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend
            wrapperStyle={{ paddingTop: 20 }}
            iconType="circle"
          />
          {referenceLine && (
            <ReferenceLine
              y={referenceLine}
              stroke={CHART_THEME.colors.warning}
              strokeDasharray="5 5"
            />
          )}
          {series.map((s) => (
            <Line
              key={s.key}
              type={s.type || 'monotone'}
              dataKey={s.key}
              name={s.name}
              stroke={s.color || CHART_THEME.colors.primary}
              strokeWidth={2}
              dot={showDots ? { r: 4, strokeWidth: 0 } : false}
              activeDot={{ r: 6, strokeWidth: 0 }}
              fillOpacity={1}
              fill={`url(#gradient-${s.key})`}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

// ============================================================================
// AREA CHART COMPONENT
// ============================================================================

export interface AreaChartProps extends BaseChartProps {
  /** Data key for X axis */
  xKey: string;
  /** Series configuration */
  series: ChartSeries[];
  /** Show stacked areas */
  stacked?: boolean;
  /** Y axis domain */
  yDomain?: [number | 'auto', number | 'auto'];
}

export const AreaChartComponent: React.FC<AreaChartProps> = ({
  data,
  xKey,
  series,
  height = 300,
  stacked = false,
  yDomain = [0, 'auto'],
  loading = false,
  emptyMessage = 'No data available',
  className,
}) => {
  if (loading) return <ChartSkeleton height={height} />;
  if (!data || data.length === 0) return <EmptyState height={height} message={emptyMessage} />;

  return (
    <div className={classNames('w-full', className)}>
      <ResponsiveContainer width="100%" height={height}>
        <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <defs>
            {series.map((s) => (
              <linearGradient
                key={`gradient-${s.key}`}
                id={`gradient-${s.key}`}
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop
                  offset="5%"
                  stopColor={s.color || CHART_THEME.colors.primary}
                  stopOpacity={0.4}
                />
                <stop
                  offset="95%"
                  stopColor={s.color || CHART_THEME.colors.primary}
                  stopOpacity={0}
                />
              </linearGradient>
            ))}
          </defs>
          <CartesianGrid
            strokeDasharray="3 3"
            stroke={CHART_THEME.colors.grid}
            vertical={false}
          />
          <XAxis
            dataKey={xKey}
            stroke={CHART_THEME.colors.textSecondary}
            fontSize={CHART_THEME.fontSize}
            tickLine={false}
            axisLine={{ stroke: CHART_THEME.colors.grid }}
          />
          <YAxis
            stroke={CHART_THEME.colors.textSecondary}
            fontSize={CHART_THEME.fontSize}
            tickLine={false}
            axisLine={false}
            domain={yDomain}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend
            wrapperStyle={{ paddingTop: 20 }}
            iconType="circle"
          />
          {series.map((s) => (
            <Area
              key={s.key}
              type={s.type || 'monotone'}
              dataKey={s.key}
              name={s.name}
              stroke={s.color || CHART_THEME.colors.primary}
              strokeWidth={2}
              fill={`url(#gradient-${s.key})`}
              stackId={stacked ? 'stack' : undefined}
            />
          ))}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

// ============================================================================
// BAR CHART COMPONENT
// ============================================================================

export interface BarChartProps extends BaseChartProps {
  /** Data key for X axis */
  xKey: string;
  /** Series configuration */
  series: ChartSeries[];
  /** Show stacked bars */
  stacked?: boolean;
  /** Bar radius */
  radius?: number;
  /** Y axis domain */
  yDomain?: [number | 'auto', number | 'auto'];
}

export const BarChartComponent: React.FC<BarChartProps> = ({
  data,
  xKey,
  series,
  height = 300,
  stacked = false,
  radius = 4,
  yDomain = [0, 'auto'],
  loading = false,
  emptyMessage = 'No data available',
  className,
}) => {
  if (loading) return <ChartSkeleton height={height} />;
  if (!data || data.length === 0) return <EmptyState height={height} message={emptyMessage} />;

  return (
    <div className={classNames('w-full', className)}>
      <ResponsiveContainer width="100%" height={height}>
        <BarChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <CartesianGrid
            strokeDasharray="3 3"
            stroke={CHART_THEME.colors.grid}
            vertical={false}
          />
          <XAxis
            dataKey={xKey}
            stroke={CHART_THEME.colors.textSecondary}
            fontSize={CHART_THEME.fontSize}
            tickLine={false}
            axisLine={{ stroke: CHART_THEME.colors.grid }}
          />
          <YAxis
            stroke={CHART_THEME.colors.textSecondary}
            fontSize={CHART_THEME.fontSize}
            tickLine={false}
            axisLine={false}
            domain={yDomain}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend
            wrapperStyle={{ paddingTop: 20 }}
            iconType="circle"
          />
          {series.map((s) => (
            <Bar
              key={s.key}
              dataKey={s.key}
              name={s.name}
              fill={s.color || CHART_THEME.colors.primary}
              radius={[radius, radius, 0, 0]}
              stackId={stacked ? 'stack' : undefined}
            />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

// ============================================================================
// PIE CHART COMPONENT
// ============================================================================

export interface PieChartData {
  name: string;
  value: number;
  color?: string;
}

export interface PieChartProps extends Omit<BaseChartProps, 'data'> {
  /** Pie chart data */
  data: PieChartData[];
  /** Inner radius for donut chart (0 for pie) */
  innerRadius?: number;
  /** Show labels */
  showLabels?: boolean;
  /** Show legend */
  showLegend?: boolean;
}

export const PieChartComponent: React.FC<PieChartProps> = ({
  data,
  height = 300,
  innerRadius = 0,
  showLabels = true,
  showLegend = true,
  loading = false,
  emptyMessage = 'No data available',
  className,
}) => {
  const defaultColors = [
    CHART_THEME.colors.primary,
    CHART_THEME.colors.secondary,
    CHART_THEME.colors.tertiary,
    CHART_THEME.colors.success,
    CHART_THEME.colors.warning,
    CHART_THEME.colors.error,
  ];

  if (loading) return <ChartSkeleton height={height} />;
  if (!data || data.length === 0) return <EmptyState height={height} message={emptyMessage} />;

  const total = data.reduce((sum, item) => sum + item.value, 0);

  return (
    <div className={classNames('w-full', className)}>
      <ResponsiveContainer width="100%" height={height}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={innerRadius}
            outerRadius={Math.min(height, 300) / 2 - 20}
            paddingAngle={2}
            dataKey="value"
            label={showLabels ? ({ name, percent }) => 
              `${name}: ${(percent * 100).toFixed(0)}%`
            : false}
            labelLine={showLabels}
          >
            {data.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={entry.color || defaultColors[index % defaultColors.length]}
                stroke="transparent"
              />
            ))}
          </Pie>
          <Tooltip
            content={({ active, payload }) => {
              if (active && payload && payload.length) {
                const data = payload[0];
                const percent = ((data.value as number) / total * 100).toFixed(1);
                return (
                  <div className="bg-[#1A1A24] border border-white/10 rounded-lg p-3 shadow-xl">
                    <p className="text-sm text-white font-medium">{data.name}</p>
                    <p className="text-sm text-[#00F0FF]">
                      {data.value?.toLocaleString()} ({percent}%)
                    </p>
                  </div>
                );
              }
              return null;
            }}
          />
          {showLegend && (
            <Legend
              verticalAlign="bottom"
              height={36}
              iconType="circle"
            />
          )}
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};

// ============================================================================
// MINI SPARKLINE COMPONENT
// ============================================================================

export interface SparklineProps {
  /** Data array of numbers */
  data: number[];
  /** Line color */
  color?: string;
  /** Chart width */
  width?: number;
  /** Chart height */
  height?: number;
  /** Show area fill */
  showArea?: boolean;
  /** Loading state */
  loading?: boolean;
}

export const Sparkline: React.FC<SparklineProps> = ({
  data,
  color = CHART_THEME.colors.primary,
  width = 120,
  height = 40,
  showArea = true,
  loading = false,
}) => {
  if (loading) {
    return (
      <div
        className="bg-white/5 rounded animate-pulse"
        style={{ width, height }}
      />
    );
  }

  if (!data || data.length === 0) return null;

  const chartData = data.map((value, index) => ({ index, value }));

  return (
    <div style={{ width, height }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={chartData}>
          <defs>
            <linearGradient id="sparkline-gradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={color} stopOpacity={0.3} />
              <stop offset="95%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <Area
            type="monotone"
            dataKey="value"
            stroke={color}
            strokeWidth={2}
            fill={showArea ? 'url(#sparkline-gradient)' : 'transparent'}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

export default {
  LineChart: LineChartComponent,
  AreaChart: AreaChartComponent,
  BarChart: BarChartComponent,
  PieChart: PieChartComponent,
  Sparkline,
};
