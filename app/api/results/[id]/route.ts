// /app/api/results/[id]/route.ts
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
  { params }: { params: Promise<{ id: string }> }
) {
  let connection;
  try {
    const { id: resultId } = await params;
    
    console.log('Fetching result ID:', resultId);

    if (!resultId || isNaN(parseInt(resultId))) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Invalid result ID' 
        },
        { status: 400 }
      );
    }

    connection = await mysql.createConnection(dbConfig);

    // Get result details with game info
    const [resultDetails] = await connection.execute(
      `SELECT 
         r.id,
         r.game_id,
         r.result,
         r.start_time,
         r.end_time,
         TIMESTAMPDIFF(MINUTE, r.start_time, r.end_time) as duration,
         r.created_at,
         r.updated_at,
         g.title as game_title,
         g.description as game_description
       FROM results r
       LEFT JOIN games g ON r.game_id = g.id
       WHERE r.id = ?`,
      [parseInt(resultId)]
    );

    if ((resultDetails as any[]).length === 0) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Result not found' 
        },
        { status: 404 }
      );
    }

    const result = (resultDetails as any[])[0];

    // Get previous and next results for navigation
    const [prevNextResults] = await connection.execute(
      `SELECT 
         (SELECT id FROM results WHERE start_time < ? AND game_id = ? ORDER BY start_time DESC LIMIT 1) as prev_id,
         (SELECT id FROM results WHERE start_time > ? AND game_id = ? ORDER BY start_time ASC LIMIT 1) as next_id`,
      [result.start_time, result.game_id, result.start_time, result.game_id]
    );

    const navigation = (prevNextResults as any[])[0];

    return NextResponse.json({
      success: true,
      data: {
        result: {
          id: result.id,
          game_id: result.game_id,
          game_title: result.game_title,
          game_description: result.game_description,
          result: result.result,
          start_time: result.start_time,
          end_time: result.end_time,
          duration: result.duration,
          created_at: result.created_at,
          updated_at: result.updated_at
        },
        navigation: {
          prev_id: navigation.prev_id,
          next_id: navigation.next_id
        }
      }
    });

  } catch (error) {
    console.error('Error fetching result details:', error);
    
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to fetch result details',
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