import { NextRequest, NextResponse } from 'next/server';
import { getSalaryData } from '@/lib/salary';
import { AppError } from '@/lib/errors';
import { testConnection } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    // Test database connection first
    const isConnected = await testConnection();
    if (!isConnected) {
      return NextResponse.json(
        { 
          error: 'Không thể kết nối database',
          details: 'Kiểm tra: MySQL có đang chạy? Thông tin kết nối đúng chưa?'
        },
        { status: 503 }
      );
    }

    const params = request.nextUrl.searchParams;
    const userID = params.get('userID') || '0';
    const month = parseInt(params.get('month') || String(new Date().getMonth() + 1));
    const year = parseInt(params.get('year') || String(new Date().getFullYear()));

    const result = await getSalaryData(userID, month, year);
    
    return NextResponse.json(result);

  } catch (error) {
    if (error instanceof AppError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.statusCode }
      );
    }

    // Log chi tiết lỗi
    console.error('Unexpected error:', error);
    
    return NextResponse.json(
      { 
        error: 'Internal server error',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}