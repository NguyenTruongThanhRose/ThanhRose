export interface WorkRecord {
  date: string;
  workingDay: string | number;
  overtime?: string | number;
  notes?: string;
}

export interface SalaryResult {
  table: string;
  totalWork: string;
  totalOvertime: string;
  totalMoney: string;
  totalMoney1: string;
  totalMoney2: string;
  allowances: Record<string, string>;
  deductions: Record<string, string>;
  wages: Record<string, string>;
}