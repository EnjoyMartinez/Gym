export type DashboardStat = {
  label: string;
  value: string;
  helper?: string;
};

export type ProgressMetric = {
  label: string;
  current: number;
  target: number;
  color: string;
};

export type TrendPoint = {
  label: string;
  calories: number;
  protein: number;
};

export type MacroBreakdownPoint = {
  name: string;
  value: number;
  color: string;
};
