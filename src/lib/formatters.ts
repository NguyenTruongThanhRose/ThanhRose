import { WorkRecord } from "./types";

const WEEK_DAYS = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];

export function formatMoney(amount: number): string {
  return `≈ ${Math.round(amount).toLocaleString('vi-VN')} VND`;
}

export function formatMoneyExact(amount: number): string {
  return `${Math.round(amount).toLocaleString('vi-VN')} VND`;
}

export function formatDate(dateString: string): string {
  const date = new Date(dateString);
  const dayOfWeek = date.getDay();
  const weekDay = WEEK_DAYS[dayOfWeek];
  const day = date.getDate().toString().padStart(2, '0');
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  return `${weekDay} - ${day}/${month}`;
}

export function formatWorkingDay(value: string | number): string {
  const wd = parseFloat(value.toString());
  if (isNaN(wd)) return '';
  if (wd === 0) return 'Nghỉ';
  if (wd === 1) return '1 công';
  if (wd === 2) return '2 công';
  if (wd === 0.5) return '0.5 công';
  if (wd === 0.6) return '0.6 công';
  return `${value} công`;
}

export function formatOvertime(value?: string | number): string {
  if (!value) return '';
  const overtime = parseFloat(value.toString());
  return overtime > 0 ? `${value} Giờ` : '';
}

export function formatNumber(value: number): string {
  return Number.isInteger(value) ? value.toFixed(0) : value.toFixed(2);
}

function escapeHtml(text: string): string {
  const map: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  };
  return text.replace(/[&<>"']/g, m => map[m]);
}

export function generateTableRow(record: WorkRecord): string {
  const date = formatDate(record.date);
  const workingDay = formatWorkingDay(record.workingDay);
  const overtime = formatOvertime(record.overtime);
  const notes = escapeHtml(record.notes || '');

  return `
    <tr class='text-center'>
      <td>${date}</td>
      <td>${workingDay}</td>
      <td>${overtime}</td>
      <td class='notes-cell text-truncate' style='max-width:100px;' title="${notes}">${notes}</td>
    </tr>
  `.trim();
}