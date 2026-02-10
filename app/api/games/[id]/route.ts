// Alternative version - extract ID from URL path
// /app/api/games/[id]/route.ts
import { NextRequest, NextResponse } from 'next/server';
import mysql from 'mysql2/promise';

const dbConfig = {
  host: process.env.MYSQL_HOST || 'localhost',
  user: process.env.MYSQL_USER || 'root',
  password: process.env.MYSQL_PASSWORD || '',
  database: process.env.MYSQL_DATABASE || 'game_db',
  port: parseInt(process.env.MYSQL_PORT || '3306'),
  timezone: '+00:00',
};

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  let connection;
  try {
    // Extract ID from URL path as a fallback
    const url = new URL(request.url);
    const pathSegments = url.pathname.split('/');
    const gameIdFromPath = pathSegments[pathSegments.length - 1];
    
    // Try to get from params first, then from path
    const params = await context.params;
    const gameId = params?.id || gameIdFromPath;
    
    console.log('Game ID from params:', params?.id);
    console.log('Game ID from path:', gameIdFromPath);
    console.log('Using game ID:', gameId);

    if (!gameId || isNaN(parseInt(gameId))) {
      return NextResponse.json(
        { 
          success: false, 
          error: `Invalid game ID: ${gameId}` 
        },
        { status: 400 }
      );
    }

    connection = await mysql.createConnection(dbConfig);

    // Get game details
    const [gameDetails] = await connection.execute(
      `SELECT 
         g.id,
         g.title,
         g.description,
         g.created_at,
         COUNT(r.id) as total_results,
         COALESCE(SUM(TIMESTAMPDIFF(MINUTE, r.start_time, r.end_time)), 0) as total_playtime_minutes,
         COALESCE(AVG(TIMESTAMPDIFF(MINUTE, r.start_time, r.end_time)), 0) as avg_session_duration,
         MIN(r.start_time) as first_played,
         MAX(r.start_time) as last_played,
         COUNT(DISTINCT DATE(r.start_time)) as active_days
       FROM games g
       LEFT JOIN results r ON g.id = r.game_id
       WHERE g.id = ?
       GROUP BY g.id, g.title, g.description, g.created_at`,
      [parseInt(gameId)]
    );

    if ((gameDetails as any[]).length === 0) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Game not found' 
        },
        { status: 404 }
      );
    }

    const game = (gameDetails as any[])[0];

    // Get recent results (last 10)
    const [recentResults] = await connection.execute(
      `SELECT 
         r.id,
         r.result,
         r.start_time,
         r.end_time,
         TIMESTAMPDIFF(MINUTE, r.start_time, r.end_time) as duration,
         DATE(r.start_time) as date
       FROM results r
       WHERE r.game_id = ?
       ORDER BY r.start_time DESC
       LIMIT 10`,
      [parseInt(gameId)]
    );

    // Get monthly statistics
    const [monthlyStats] = await connection.execute(
      `SELECT 
         DATE_FORMAT(r.start_time, '%Y-%m') as month,
         COUNT(r.id) as session_count,
         SUM(TIMESTAMPDIFF(MINUTE, r.start_time, r.end_time)) as total_duration,
         AVG(TIMESTAMPDIFF(MINUTE, r.start_time, r.end_time)) as avg_duration
       FROM results r
       WHERE r.game_id = ?
       GROUP BY DATE_FORMAT(r.start_time, '%Y-%m')
       ORDER BY month DESC
       LIMIT 6`,
      [parseInt(gameId)]
    );

    // Get best session (longest duration)
    const [bestSession] = await connection.execute(
      `SELECT 
         r.id,
         r.result,
         r.start_time,
         r.end_time,
         TIMESTAMPDIFF(MINUTE, r.start_time, r.end_time) as duration
       FROM results r
       WHERE r.game_id = ?
       ORDER BY TIMESTAMPDIFF(MINUTE, r.start_time, r.end_time) DESC
       LIMIT 1`,
      [parseInt(gameId)]
    );

    return NextResponse.json({
      success: true,
      data: {
        game: {
          id: game.id,
          title: game.title,
          description: game.description,
          created_at: game.created_at
        },
        statistics: {
          total_results: game.total_results || 0,
          total_playtime_minutes: game.total_playtime_minutes || 0,
          avg_session_duration: game.avg_session_duration || 0,
          first_played: game.first_played,
          last_played: game.last_played,
          active_days: game.active_days || 0
        },
        recent_results: recentResults,
        monthly_stats: monthlyStats,
        best_session: (bestSession as any[])[0] || null
      }
    });

  } catch (error) {
    console.error('Error fetching game details:', error);
    
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to fetch game details',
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