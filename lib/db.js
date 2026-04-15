import mysql from 'mysql2/promise';

const db = mysql.createPool({
    host: '127.0.0.1',
    user: 'appuser',
    password: '1234',
    database: 'covoiturage_db',
});

export default db;

console.log('Database connection pool created successfully');
