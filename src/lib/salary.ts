import { getDB } from './db';
import { WorkRecord, SalaryResult } from './types';
import { validateUserID, validateMonth, validateYear } from './validators';
import { 
  generateTableRow, 
  formatMoney, 
  formatMoneyExact, 
  formatNumber 
} from './formatters';
import { calculateTotals, hasUnexcusedAbsence, calculateSalary } from './calculations';
import { AppError } from './errors';

export async function getSalaryData(
  userID: string,
  month: number,
  year: number
): Promise<SalaryResult> {
  // Validate
  validateUserID(userID);
  validateMonth(month);
  validateYear(year);

  // Date range - Fix: Dùng số ngày cuối tháng chính xác
  const startDate = `${year}-${month.toString().padStart(2, '0')}-01`;
  const lastDay = new Date(year, month, 0).getDate(); // Lấy ngày cuối tháng
  const endDate = `${year}-${month.toString().padStart(2, '0')}-${lastDay.toString().padStart(2, '0')}`;

  try {
    // Query database
    const db = getDB();
    const [rows] = await db.query<any[]>(
      `SELECT * FROM \`${userID}\` WHERE date BETWEEN ? AND ? ORDER BY date ASC`,
      [startDate, endDate]
    );

    // Debug log - XÓA SAU KHI FIX XONG
    console.log(`\n📅 Query: ${startDate} to ${endDate}`);
    console.log(`📊 Records: ${rows?.length || 0}`);
    
    // Đếm thủ công
    let manualCount = 0;
    if (rows && rows.length > 0) {
      rows.forEach((row: any) => {
        const val = parseFloat(String(row.workingDay || '0'));
        if (!isNaN(val)) {
          manualCount += val;
          console.log(`  ${row.date}: ${row.workingDay} (${val})`);
        }
      });
      console.log(`🔢 Manual total: ${manualCount}\n`);
    }

    // No data
    if (!rows || rows.length === 0) {
      return buildNoDataResponse(month, year);
    }

    // Process data
    const records = rows as WorkRecord[];
    const tableHtml = records.map(generateTableRow).join('');
    const { totalWork, totalOvertime } = calculateTotals(records);
    const hasAbsence = hasUnexcusedAbsence(records);
    
    const salary = calculateSalary(totalWork, totalOvertime, hasAbsence);

    // Build response
    return {
      table: tableHtml,
      totalWork: `${totalWork} Công`,
      totalOvertime: `${formatNumber(totalOvertime)} Giờ`,
      totalMoney: formatMoney(salary.netIncome),
      totalMoney1: formatMoney(salary.grossIncome),
      totalMoney2: formatMoney(salary.totalWages),
      wages: {
        [`Tổng tiền ${totalWork} Công`]: formatMoney(salary.workMoney),
        [`Tổng tiền ${formatNumber(totalOvertime)} giờ Tăng ca`]: formatMoney(salary.overtimeMoney)
      },
      allowances: {
        'Phụ cấp Chăm chỉ': salary.diligence > 0 ? formatMoneyExact(salary.diligence) : '0 VND',
        'Phụ cấp Xăng xe': formatMoney(salary.gasoline),
        'Phụ cấp Nhà ở': formatMoney(salary.housing),
        'Phụ cấp Sáng kiến': formatMoney(salary.initiative)
      },
      deductions: {
        'Bảo Hiểm Xã Hội (8% LCB)': formatMoneyExact(salary.bhxh),
        'Bảo Hiểm Y Tế (1.5% LCB)': formatMoneyExact(salary.bhyt),
        'Bảo Hiểm Thất Nghiệp (1% LCB)': formatMoneyExact(salary.bhtn),
        'Phí Công Đoàn': formatMoneyExact(salary.unionFee)
      }
    };

  } catch (error) {
    console.error('Database error:', error);
    throw new AppError('Lỗi truy vấn dữ liệu', 500);
  }
}

function buildNoDataResponse(month: number, year: number): SalaryResult {
  const message = `Không có dữ liệu của tháng ${month} năm ${year}`;
  
  return {
    table: "<tr><td colspan='4' class='text-center'>Không có dữ liệu</td></tr>",
    totalWork: '0 Công',
    totalOvertime: '0 Giờ',
    totalMoney: '0 VND',
    totalMoney1: '0 VND',
    totalMoney2: '0 VND',
    allowances: { [message]: '⚠️' },
    deductions: { [message]: '⚠️' },
    wages: { [message]: '⚠️' }
  };
}