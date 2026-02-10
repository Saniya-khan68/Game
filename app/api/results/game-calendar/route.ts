// /app/api/results/game-calendar/route.ts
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
    const gameId = searchParams.get('gameId');
    const year = searchParams.get('year') || new Date().getFullYear().toString();
    const month = searchParams.get('month') || (new Date().getMonth() + 1).toString();

    // Validate inputs
    if (!gameId) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'gameId is required' 
        },
        { status: 400 }
      );
    }

    if (!/^\d{4}$/.test(year)) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Invalid year format. Use YYYY' 
        },
        { status: 400 }
      );
    }

    if (!/^(1[0-2]|[1-9])$/.test(month)) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Invalid month. Use 1-12' 
        },
        { status: 400 }
      );
    }

    // Calculate start and end of the month
    const monthPadded = month.padStart(2, '0');
    const startDate = `${year}-${monthPadded}-01`;
    const lastDay = new Date(parseInt(year), parseInt(month), 0).getDate();
    const endDate = `${year}-${monthPadded}-${lastDay.toString().padStart(2, '0')}`;

    console.log('Fetching data for:', { gameId, year, month, startDate, endDate });

    connection = await mysql.createConnection(dbConfig);

    // Get game info first
    const [gameInfo] = await connection.execute(
      'SELECT id, title FROM games WHERE id = ?',
      [gameId]
    );

    if ((gameInfo as any[]).length === 0) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Game not found' 
        },
        { status: 404 }
      );
    }

    const game = (gameInfo as any[])[0];
    console.log('Game found:', game);

    // Get results for the game in the specified month
    const [results] = await connection.execute(
      `SELECT 
         r.id,
         r.result,
         r.start_time,
         r.end_time,
         TIMESTAMPDIFF(MINUTE, r.start_time, r.end_time) as duration,
         DATE(r.start_time) as date,
         DAY(r.start_time) as day,
         TIME(r.start_time) as start_time_only,
         TIME(r.end_time) as end_time_only,
         DAYNAME(r.start_time) as day_name
       FROM results r
       WHERE r.game_id = ? 
         AND r.start_time >= ? 
         AND r.start_time <= ?
       ORDER BY r.start_time ASC`,
      [gameId, `${startDate} 00:00:00`, `${endDate} 23:59:59`]
    );

    console.log('Results found:', (results as any[]).length);

    // Group results by date
    const calendarData: Record<string, any> = {};
    const resultsList = results as any[];
    
    resultsList.forEach((row: any) => {
      // Fix date formatting
      let dateStr: string;
      
      if (row.date instanceof Date) {
        dateStr = row.date.toISOString().split('T')[0];
      } else if (typeof row.date === 'string') {
        // If it's already a string in YYYY-MM-DD format
        dateStr = row.date;
      } else {
        // If it's a MySQL date object
        const dateObj = new Date(row.date);
        dateStr = dateObj.toISOString().split('T')[0];
      }
      
      console.log('Processing row:', { 
        originalDate: row.date, 
        formattedDate: dateStr,
        day: row.day 
      });
      
      if (!calendarData[dateStr]) {
        calendarData[dateStr] = {
          date: dateStr,
          day: row.day,
          dayName: row.day_name,
          results: [],
          totalDuration: 0
        };
      }
      
      // Fix time formatting
      const startTime = row.start_time instanceof Date 
        ? row.start_time.toISOString()
        : row.start_time;
        
      const endTime = row.end_time instanceof Date 
        ? row.end_time.toISOString()
        : row.end_time;
      
      calendarData[dateStr].results.push({
        id: row.id,
        result: row.result,
        start_time: startTime,
        end_time: endTime,
        start_time_only: row.start_time_only,
        end_time_only: row.end_time_only,
        duration: row.duration
      });
      
      calendarData[dateStr].totalDuration += row.duration;
    });

    console.log('Calendar data grouped into', Object.keys(calendarData).length, 'days');

    // Calculate statistics
    const [stats] = await connection.execute(
      `SELECT 
         COUNT(r.id) as total_sessions,
         SUM(TIMESTAMPDIFF(MINUTE, r.start_time, r.end_time)) as total_duration_minutes,
         AVG(TIMESTAMPDIFF(MINUTE, r.start_time, r.end_time)) as avg_duration_minutes,
         MIN(r.start_time) as first_session,
         MAX(r.start_time) as last_session,
         COUNT(DISTINCT DATE(r.start_time)) as active_days
       FROM results r
       WHERE r.game_id = ? 
         AND r.start_time >= ? 
         AND r.start_time <= ?`,
      [gameId, `${startDate} 00:00:00`, `${endDate} 23:59:59`]
    );

    const statsData = (stats as any)[0] || {};
    console.log('Month stats:', statsData);

    // Get all time statistics for this game
    const [allTimeStats] = await connection.execute(
      `SELECT 
         COUNT(r.id) as total_sessions_all_time,
         SUM(TIMESTAMPDIFF(MINUTE, r.start_time, r.end_time)) as total_duration_all_time,
         MIN(r.start_time) as first_session_all_time,
         MAX(r.start_time) as last_session_all_time
       FROM results r
       WHERE r.game_id = ?`,
      [gameId]
    );

    const allTimeStatsData = (allTimeStats as any)[0] || {};
    console.log('All time stats:', allTimeStatsData);

    // Format dates properly for JSON response
    const formatDateForJSON = (dateValue: any) => {
      if (!dateValue) return null;
      
      if (dateValue instanceof Date) {
        return dateValue.toISOString();
      } else if (typeof dateValue === 'string') {
        // Try to parse the string as a date
        const dateObj = new Date(dateValue);
        return isNaN(dateObj.getTime()) ? dateValue : dateObj.toISOString();
      }
      return dateValue;
    };

    return NextResponse.json({
      success: true,
      data: {
        game: game,
        month: parseInt(month),
        year: parseInt(year),
        calendar: calendarData,
        statistics: {
          month: {
            total_sessions: statsData.total_sessions || 0,
            total_duration_minutes: statsData.total_duration_minutes || 0,
            avg_duration_minutes: statsData.avg_duration_minutes || 0,
            first_session: formatDateForJSON(statsData.first_session),
            last_session: formatDateForJSON(statsData.last_session),
            active_days: statsData.active_days || 0
          },
          all_time: {
            total_sessions: allTimeStatsData.total_sessions_all_time || 0,
            total_duration_minutes: allTimeStatsData.total_duration_all_time || 0,
            first_session: formatDateForJSON(allTimeStatsData.first_session_all_time),
            last_session: formatDateForJSON(allTimeStatsData.last_session_all_time)
          }
        }
      }
    });

  } catch (error) {
    console.error('Error fetching game calendar data:', error);
    
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to fetch game calendar data',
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