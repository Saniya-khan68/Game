import { NextRequest, NextResponse } from 'next/server';
import mysql from 'mysql2/promise';

const dbConfig = {
  host: process.env.MYSQL_HOST || 'localhost',
  user: process.env.MYSQL_USER || 'root',
  password: process.env.MYSQL_PASSWORD || '',
  database: process.env.MYSQL_DATABASE || 'gamedb',
  port: 3306,
};

export async function POST(request: NextRequest) {
  let connection: mysql.Connection | null = null;
  
  try {
    const body = await request.json();
    const { game_id, description, future_date } = body;

    // Validate required fields
    if (!game_id || !description || !future_date) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Validate future_date is a valid date
    const futureDate = new Date(future_date);
    if (isNaN(futureDate.getTime())) {
      return NextResponse.json(
        { success: false, error: 'Invalid date format' },
        { status: 400 }
      );
    }

    // Create connection
    connection = await mysql.createConnection(dbConfig);

    // Verify game exists
    const [gameRows] = await connection.execute(
      'SELECT id FROM games WHERE id = ?',
      [game_id]
    );
    
    if ((gameRows as any).length === 0) {
      return NextResponse.json(
        { success: false, error: 'Game not found' },
        { status: 404 }
      );
    }

    // Insert the prediction
    const [result] = await connection.execute(
      `INSERT INTO predictions (game_id, description, future_date) 
       VALUES (?, ?, ?)`,
      [game_id, description, future_date]
    );

    const insertResult = result as mysql.ResultSetHeader;

    // Get the newly created prediction with game details
    const [newPredictionRows] = await connection.execute(
      `SELECT 
         p.id as prediction_id,
         p.description as prediction_description,
         p.future_date,
         p.created_at,
         g.id as game_id,
         g.title as game_title,
         g.description as game_description
       FROM predictions p
       JOIN games g ON p.game_id = g.id
       WHERE p.id = ?`,
      [insertResult.insertId]
    );

    return NextResponse.json({
      success: true,
      message: 'Prediction created successfully',
      prediction: (newPredictionRows as any)[0],
      id: insertResult.insertId
    }, { status: 201 });

  } catch (error) {
    console.error('Error creating prediction:', error);
    
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Failed to create prediction'
      },
      { status: 500 }
    );
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}