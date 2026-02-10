// /app/api/results/calendar/route.ts
import { NextRequest, NextResponse } from 'next/server';
import mysql from 'mysql2/promise';

const dbConfig = {
  host: process.env.MYSQL_HOST || 'localhost',
  user: process.env.MYSQL_USER || 'root',
  password: process.env.MYSQL_PASSWORD || '',
  database: process.env.MYSQL_DATABASE || 'game_db',
  port: parseInt(process.env.MYSQL_PORT || '3306'),
};

export async function GET(request: NextRequest) {
  let connection;
  try {
    const searchParams = request.nextUrl.searchParams;
    const year = searchParams.get('year') || new Date().getFullYear().toString();

    // Validate year
    if (!/^\d{4}$/.test(year)) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Invalid year format. Use YYYY' 
        },
        { status: 400 }
      );
    }

    // Calculate start and end of the year
    const startDate = `${year}-01-01`;
    const endDate = `${year}-12-31`;

    connection = await mysql.createConnection(dbConfig);

    // First, get dates with results count
    const [dateCounts] = await connection.execute(
      `SELECT 
         DATE(r.start_time) as date,
         COUNT(r.id) as result_count
       FROM results r
       WHERE DATE(r.start_time) BETWEEN ? AND ?
       GROUP BY DATE(r.start_time)
       ORDER BY date DESC`,
      [startDate, endDate]
    );

    // Format data for calendar
    const calendarData: Record<string, any> = {};
    
    // Initialize all dates with empty results
    (dateCounts as any[]).forEach((row: any) => {
      const dateStr = row.date.toISOString().split('T')[0];
      calendarData[dateStr] = {
        count: row.result_count,
        results: []
      };
    });

    // Now get detailed results for each date
    if (Object.keys(calendarData).length > 0) {
      const [detailedResults] = await connection.execute(
        `SELECT 
           r.id,
           r.game_id,
           r.result,
           r.start_time,
           r.end_time,
           TIMESTAMPDIFF(MINUTE, r.start_time, r.end_time) as duration,
           g.title as game_title,
           DATE(r.start_time) as date
         FROM results r
         LEFT JOIN games g ON r.game_id = g.id
         WHERE DATE(r.start_time) BETWEEN ? AND ?
         ORDER BY r.start_time ASC`,
        [startDate, endDate]
      );

      // Group results by date
      (detailedResults as any[]).forEach((row: any) => {
        const dateStr = row.date.toISOString().split('T')[0];
        if (calendarData[dateStr]) {
          calendarData[dateStr].results.push({
            id: row.id,
            game_id: row.game_id,
            game_title: row.game_title,
            result: row.result,
            start_time: row.start_time,
            end_time: row.end_time,
            duration: row.duration
          });
        }
      });
    }

    // Get statistics for the year
    const [stats] = await connection.execute(
      `SELECT 
         COUNT(r.id) as total_results,
         COUNT(DISTINCT r.game_id) as games_played,
         AVG(TIMESTAMPDIFF(MINUTE, r.start_time, r.end_time)) as avg_duration_minutes,
         MIN(r.start_time) as first_result_date,
         MAX(r.start_time) as last_result_date
       FROM results r
       WHERE DATE(r.start_time) BETWEEN ? AND ?`,
      [startDate, endDate]
    );

    // Calculate active days
    const activeDays = Object.keys(calendarData).length;

    return NextResponse.json({
      success: true,
      data: {
        year: parseInt(year),
        calendar: calendarData,
        statistics: {
          total_results: (stats as any)[0]?.total_results || 0,
          games_played: (stats as any)[0]?.games_played || 0,
          avg_duration_minutes: (stats as any)[0]?.avg_duration_minutes || 0,
          first_result_date: (stats as any)[0]?.first_result_date || null,
          last_result_date: (stats as any)[0]?.last_result_date || null,
          active_days: activeDays
        }
      }
    });

  } catch (error) {
    console.error('Error fetching calendar data:', error);
    
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to fetch calendar data',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}