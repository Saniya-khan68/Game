// /app/api/games/with-stats/route.ts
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

export async function GET() {
  let connection;
  try {
    connection = await mysql.createConnection(dbConfig);

    const [games] = await connection.execute(`
      SELECT 
        g.id,
        g.title,
        g.description,
        g.created_at,
        COUNT(r.id) as total_results,
        COALESCE(SUM(TIMESTAMPDIFF(MINUTE, r.start_time, r.end_time)), 0) as total_playtime_minutes,
        COALESCE(AVG(TIMESTAMPDIFF(MINUTE, r.start_time, r.end_time)), 0) as avg_session_duration,
        MAX(r.start_time) as last_played
      FROM games g
      LEFT JOIN results r ON g.id = r.game_id
      GROUP BY g.id, g.title, g.description, g.created_at
      ORDER BY COUNT(r.id) DESC, g.title ASC
    `);

    return NextResponse.json({
      success: true,
      data: games
    });

  } catch (error) {
    console.error('Error fetching games with stats:', error);
    
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to fetch games with statistics'
      },
      { status: 500 }
    );
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}