import { NextRequest, NextResponse } from 'next/server';
import mysql from 'mysql2/promise';

const dbConfig = {
  host: process.env.MYSQL_HOST || 'localhost',
  user: process.env.MYSQL_USER || 'root',
  password: process.env.MYSQL_PASSWORD || '',
  database: process.env.MYSQL_DATABASE || 'gamedb',
  port: 3306,
};

export async function GET(request: NextRequest) {
  let connection: mysql.Connection | null = null;
  
  try {
    connection = await mysql.createConnection(dbConfig);

    // Fetch all games
    const [games] = await connection.execute(`
      SELECT id, title, description, created_at 
      FROM games 
      ORDER BY title ASC
    `);

    return NextResponse.json({
      success: true,
      games,
      count: (games as Array<any>).length
    });

  } catch (error) {
    console.error('Error fetching games:', error);
    
    // Return sample games if database fails
    const sampleGames = [
      {
        id: 1,
        title: 'Fortnite',
        description: 'Battle Royale game by Epic Games',
        created_at: '2024-01-01T00:00:00.000Z'
      },
      {
        id: 2,
        title: 'Valorant',
        description: 'Tactical shooter by Riot Games',
        created_at: '2024-01-01T00:00:00.000Z'
      }
    ];

    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Database connection failed',
      games: sampleGames,
      count: sampleGames.length,
      note: 'Showing sample data due to database error'
    });

  } finally {
    if (connection) {
      await connection.end();
    }
  }
}