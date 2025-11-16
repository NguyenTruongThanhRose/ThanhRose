import { VALID_USER_IDS } from './config';
import { AppError } from './errors';

export function validateUserID(userID: string): void {
  if (!VALID_USER_IDS.includes(userID)) {
    throw new AppError('UserID không hợp lệ.', 400);
  }
}

export function validateMonth(month: number): void {
  if (month < 1 || month > 12) {
    throw new AppError('Tháng không hợp lệ', 400);
  }
}

export function validateYear(year: number): void {
  if (year < 2000 || year > 2100) {
    throw new AppError('Năm không hợp lệ', 400);
  }
}