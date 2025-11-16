import { NextRequest, NextResponse } from 'next/server';
import { getDB } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const params = request.nextUrl.searchParams;
    const userID = params.get('userID') || '5186';
    const month = parseInt(params.get('month') || '10');
    const year = parseInt(params.get('year') || '2025');

    const startDate = `${year}-${month.toString().padStart(2, '0')}-01`;
    const lastDay = new Date(year, month, 0).getDate();
    const endDate = `${year}-${month.toString().padStart(2, '0')}-${lastDay.toString().padStart(2, '0')}`;

    const db = getDB();
    const [rows] = await db.query<any[]>(
      `SELECT date, workingDay, overtime, notes FROM \`${userID}\` WHERE date BETWEEN ? AND ? ORDER BY date ASC`,
      [startDate, endDate]
    );

    const totalWork = rows.reduce((sum: number, row: any) => {
      const work = parseFloat(row.workingDay?.toString() || '0');
      return sum + (isNaN(work) ? 0 : work);
    }, 0);

    return NextResponse.json({
      query: {
        startDate,
        endDate,
        userID
      },
      stats: {
        totalRecords: rows.length,
        totalWorkDays: totalWork,
        firstDate: rows[0]?.date,
        lastDate: rows[rows.length - 1]?.date
      },
      records: rows.map((row: any) => ({
        date: row.date,
        workingDay: row.workingDay,
        overtime: row.overtime,
        notes: row.notes
      }))
    });

  } catch (error) {
    console.error('Debug error:', error);
    return NextResponse.json(
      { error: 'Debug failed', details: error instanceof Error ? error.message : 'Unknown' },
      { status: 500 }
    );
  }
}