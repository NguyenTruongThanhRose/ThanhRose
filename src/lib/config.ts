export const DATABASE_CONFIG = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '3306'),
  user: process.env.DB_USER || 'arownod69qn_nguyentruongthanh',
  password: process.env.DB_PASSWORD || '26022003Asd@',
  database: process.env.DB_NAME || 'arownod69qn_nguyentruongthanh',
  charset: 'utf8mb4',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  connectTimeout: 10000
};

export const VALID_USER_IDS = ['5186', '5187'];

export const SALARY_CONFIG = {
  moneyPerWork: 208764.23076923,
  moneyPerOvertime: 39143.296296296,
  basicSalary: 5427870,
  bhxhRate: 0.08,
  bhytRate: 0.015,
  bhtnRate: 0.01,
  unionFee: 35000,
  diligenceAllowance: 500000,
  gasolineRate: 9615.3846153846,
  housingRate: 9615.3846153846,
  initiativeRate: 9020.3846153846
};