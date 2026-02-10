// /app/api/games/add/route.ts
import { NextRequest, NextResponse } from 'next/server';
import mysql from 'mysql2/promise';

// Database connection configuration
const dbConfig = {
  host: process.env.MYSQL_HOST || 'localhost',
  user: process.env.MYSQL_USER || 'root',
  password: process.env.MYSQL_PASSWORD || '',
  database: process.env.MYSQL_DATABASE || 'game_db',
  port: parseInt(process.env.MYSQL_PORT || '3306'),
};

export async function POST(request: NextRequest) {
  let connection;
  try {
    // Parse request body
    const body = await request.json();
    const { title, description } = body;

    // Validate required fields
    if (!title || !description) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Title and description are required' 
        },
        { status: 400 }
      );
    }

    // Connect to MySQL
    connection = await mysql.createConnection(dbConfig);

    // Create games table if it doesn't exist
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS games (
        id INT AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        description TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    // Insert game into database
    const [result] = await connection.execute(
      'INSERT INTO games (title, description) VALUES (?, ?)',
      [title.trim(), description.trim()]
    );

    // Get the inserted ID (MySQL returns it differently)
    const insertId = (result as any).insertId;

    return NextResponse.json({
      success: true,
      message: 'Game added successfully',
      data: {
        id: insertId,
        title: title.trim(),
        description: description.trim(),
        createdAt: new Date(),
        updatedAt: new Date(),
      }
    }, { status: 201 });

  } catch (error) {
    console.error('Error adding game:', error);
    
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to add game',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  } finally {
    // Close connection
    if (connection) {
      await connection.end();
    }
  }
}

// Optional: GET endpoint to fetch all games
export async function GET() {
  let connection;
  try {
    // Connect to MySQL
    connection = await mysql.createConnection(dbConfig);

    // Fetch all games
    const [rows] = await connection.execute('SELECT * FROM games ORDER BY created_at DESC');

    return NextResponse.json({
      success: true,
      data: rows
    });

  } catch (error) {
    console.error('Error fetching games:', error);
    
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to fetch games'
      },
      { status: 500 }
    );
  } finally {
    // Close connection
    if (connection) {
      await connection.end();
    }
  }
}