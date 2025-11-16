import { WorkRecord } from './types';
import { SALARY_CONFIG } from './config';

export function calculateTotals(records: WorkRecord[]) {
  let totalWork = 0;
  let totalOvertime = 0;

  for (const record of records) {
    // Parse workingDay - handle string "1", "0", "0.5", etc
    const workStr = String(record.workingDay || '0').trim();
    const work = parseFloat(workStr);
    
    // Parse overtime
    const overtimeStr = String(record.overtime || '0').trim();
    const overtime = parseFloat(overtimeStr);
    
    // Add to total - QUAN TRỌNG: Phải cộng cả giá trị 0 trở lên
    if (!isNaN(work)) {
      totalWork += work;
    }
    
    if (!isNaN(overtime)) {
      totalOvertime += overtime;
    }
  }

  return { totalWork, totalOvertime };
}

export function hasUnexcusedAbsence(records: WorkRecord[]): boolean {
  return records.some(record => {
    const date = new Date(record.date);
    const dayOfWeek = date.getDay();
    const isSunday = dayOfWeek === 0;
    const workingDay = parseFloat(record.workingDay?.toString() || '0');
    const notes = (record.notes || '').toLowerCase().trim();
    
    return !isSunday && workingDay === 0 && notes === 'nghỉ không phép';
  });
}

export function calculateSalary(totalWork: number, totalOvertime: number, hasAbsence: boolean) {
  const {
    moneyPerWork,
    moneyPerOvertime,
    basicSalary,
    bhxhRate,
    bhytRate,
    bhtnRate,
    unionFee,
    diligenceAllowance,
    gasolineRate,
    housingRate,
    initiativeRate
  } = SALARY_CONFIG;

  // Lương cơ bản
  const workMoney = moneyPerWork * totalWork;
  const overtimeMoney = moneyPerOvertime * totalOvertime;

  // Phụ cấp
  const diligence = (totalWork > 0 || totalOvertime > 0) && !hasAbsence ? diligenceAllowance : 0;
  const gasoline = gasolineRate * totalWork;
  const housing = housingRate * totalWork;
  const initiative = initiativeRate * totalWork;

  // Khấu trừ
  const bhxh = bhxhRate * basicSalary;
  const bhyt = bhytRate * basicSalary;
  const bhtn = bhtnRate * basicSalary;

  // Tổng
  const totalAllowances = diligence + gasoline + housing + initiative;
  const totalWages = workMoney + overtimeMoney;
  const grossIncome = totalWages + totalAllowances;
  const totalDeductions = bhxh + bhyt + bhtn + unionFee;
  const netIncome = grossIncome - totalDeductions;

  return {
    workMoney,
    overtimeMoney,
    diligence,
    gasoline,
    housing,
    initiative,
    bhxh,
    bhyt,
    bhtn,
    unionFee,
    totalWages,
    grossIncome,
    netIncome
  };
}