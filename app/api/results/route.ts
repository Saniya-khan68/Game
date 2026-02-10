import { NextRequest, NextResponse } from 'next/server';
import mysql, {
  RowDataPacket,
  ResultSetHeader,
} from 'mysql2/promise';

const dbConfig = {
  host: process.env.MYSQL_HOST || 'localhost',
  user: process.env.MYSQL_USER || 'root',
  password: process.env.MYSQL_PASSWORD || '',
  database: process.env.MYSQL_DATABASE || 'game_db',
  port: Number(process.env.MYSQL_PORT || 3306),
};

/* -------------------- GET RESULTS -------------------- */
export async function GET(request: NextRequest) {
  let connection: mysql.Connection | null = null;

  try {
    const gameId = request.nextUrl.searchParams.get('gameId');
    connection = await mysql.createConnection(dbConfig);

    let query = `
      SELECT r.*, g.title AS game_title
      FROM results r
      LEFT JOIN games g ON r.game_id = g.id
      ORDER BY r.created_at DESC
    `;
    const params: any[] = [];

    if (gameId) {
      query = `
        SELECT r.*, g.title AS game_title
        FROM results r
        LEFT JOIN games g ON r.game_id = g.id
        WHERE r.game_id = ?
        ORDER BY r.created_at DESC
      `;
      params.push(gameId);
    }

    const [rows] = await connection.execute<RowDataPacket[]>(
      query,
      params
    );

    return NextResponse.json({
      success: true,
      data: rows,
    });

  } catch (error) {
    console.error('Error fetching results:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch results' },
      { status: 500 }
    );
  } finally {
    await connection?.end();
  }
}

/* -------------------- ADD RESULT -------------------- */
export async function POST(request: NextRequest) {
  let connection: mysql.Connection | null = null;

  try {
    const { game_id, result, start_time, end_time } =
      await request.json();

    if (!game_id || !result || !start_time || !end_time) {
      return NextResponse.json(
        {
          success: false,
          error:
            'All fields are required: game_id, result, start_time, end_time',
        },
        { status: 400 }
      );
    }

    const startTime = new Date(start_time);
    const endTime = new Date(end_time);

    if (isNaN(startTime.getTime()) || isNaN(endTime.getTime())) {
      return NextResponse.json(
        { success: false, error: 'Invalid date format' },
        { status: 400 }
      );
    }

    if (endTime <= startTime) {
      return NextResponse.json(
        { success: false, error: 'End time must be after start time' },
        { status: 400 }
      );
    }

    connection = await mysql.createConnection(dbConfig);

    await connection.execute(`
      CREATE TABLE IF NOT EXISTS results (
        id INT AUTO_INCREMENT PRIMARY KEY,
        game_id INT NOT NULL,
        result VARCHAR(500) NOT NULL,
        start_time DATETIME NOT NULL,
        end_time DATETIME NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
          ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (game_id) REFERENCES games(id) ON DELETE CASCADE
      )
    `);

    /* INSERT */
    const [insertResult] =
      await connection.execute<ResultSetHeader>(
        `INSERT INTO results (game_id, result, start_time, end_time)
         VALUES (?, ?, ?, ?)`,
        [game_id, result.trim(), startTime, endTime]
      );

    const insertId = insertResult.insertId;

    /* FETCH CREATED ROW */
    const [rows] = await connection.execute<RowDataPacket[]>(
      `
      SELECT r.*, g.title AS game_title
      FROM results r
      LEFT JOIN games g ON r.game_id = g.id
      WHERE r.id = ?
      `,
      [insertId]
    );

    return NextResponse.json(
      {
        success: true,
        message: 'Result added successfully',
        data: rows[0],
      },
      { status: 201 }
    );

  } catch (error) {
    console.error('Error adding result:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to add result',
        details:
          error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  } finally {
    await connection?.end();
  }
}
