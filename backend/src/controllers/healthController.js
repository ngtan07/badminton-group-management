import { getDatabaseStatus } from '../config/database.js';

const DATABASE_STATES = ['disconnected', 'connected', 'connecting', 'disconnecting'];

export const getHealth = (req, res) => {
    const databaseState = DATABASE_STATES[getDatabaseStatus()] || 'unknown';

    res.status(200).json({
        success: true,
        message: 'Bamatong API is healthy',
        data: {
            service: 'bamatong-api',
            environment: process.env.NODE_ENV || 'development',
            database: databaseState,
            timestamp: new Date().toISOString(),
        },
    });
};
