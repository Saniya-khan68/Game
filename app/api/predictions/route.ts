import { NextRequest, NextResponse } from 'next/server';
import mysql from 'mysql2/promise';

// MySQL connection configuration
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
    // Create connection
    connection = await mysql.createConnection(dbConfig);
    
    // Create tables if they don't exist
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS games (
        id INT AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        description TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    await connection.execute(`
      CREATE TABLE IF NOT EXISTS predictions (
        id INT AUTO_INCREMENT PRIMARY KEY,
        game_id INT NOT NULL,
        description TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        future_date DATE NOT NULL,
        FOREIGN KEY (game_id) REFERENCES games(id) ON DELETE CASCADE
      )
    `);

    // Check if we have sample data, if not, insert some
    const [gameRows] = await connection.execute('SELECT COUNT(*) as count FROM games');
    const gameCount = (gameRows as any)[0].count;
    
    if (gameCount === 0) {
      // Insert sample games
      await connection.execute(`
        INSERT INTO games (title, description) VALUES 
        ('Fortnite', 'Battle Royale game by Epic Games'),
        ('Valorant', 'Tactical shooter by Riot Games'),
        ('Minecraft', 'Sandbox building game'),
        ('CS:GO 2', 'First-person shooter by Valve'),
        ('Apex Legends', 'Battle Royale by Respawn Entertainment'),
        ('League of Legends', 'MOBA by Riot Games')
      `);
      
      // Insert sample predictions
      await connection.execute(`
        INSERT INTO predictions (game_id, description, future_date) VALUES
        (1, 'New season with alien theme will be released in June 2024', '2024-06-01'),
        (1, 'Cross-over event with Marvel announced for July 2024', '2024-07-15'),
        (2, 'New agent with healing abilities coming in next update', '2024-05-20'),
        (3, 'Major update with archaeology features and new biomes', '2024-08-01'),
        (4, 'New competitive map release scheduled for tournament season', '2024-06-30'),
        (5, 'New legend with gravity manipulation powers leaked', '2024-09-10'),
        (6, 'Worlds 2024 to feature new champion and major meta shift', '2024-10-15')
      `);
    }

    // Fetch all predictions with game details
    const [predictions] = await connection.execute(`
      SELECT 
        p.id as prediction_id,
        p.description as prediction_description,
        p.future_date,
        p.created_at,
        g.id as game_id,
        g.title as game_title,
        g.description as game_description
      FROM predictions p
      JOIN games g ON p.game_id = g.id
      ORDER BY p.future_date ASC, p.created_at DESC
    `);

    return NextResponse.json({
      success: true,
      predictions,
      count: (predictions as Array<any>).length
    });

  } catch (error) {
    console.error('Database error:', error);
    
    // Return sample data if database connection fails
    const samplePredictions = [
      {
        prediction_id: 1,
        prediction_description: 'New season with alien theme will be released',
        future_date: '2024-06-01T00:00:00.000Z',
        created_at: '2024-01-15T10:30:00.000Z',
        game_id: 1,
        game_title: 'Fortnite',
        game_description: 'Battle Royale game by Epic Games'
      },
      {
        prediction_id: 2,
        prediction_description: 'New agent with healing abilities coming soon',
        future_date: '2024-05-20T00:00:00.000Z',
        created_at: '2024-01-10T14:20:00.000Z',
        game_id: 2,
        game_title: 'Valorant',
        game_description: 'Tactical shooter by Riot Games'
      }
    ];

    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Database connection failed',
      predictions: samplePredictions,
      count: samplePredictions.length,
      note: 'Showing sample data due to database error'
    });

  } finally {
    if (connection) {
      await connection.end();
    }
  }
}