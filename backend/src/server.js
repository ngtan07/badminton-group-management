import dotenv from 'dotenv';
import { app } from './app.js';
import { connectDatabase } from './config/database.js';

dotenv.config();

const port = Number(process.env.PORT || 5000);

const startServer = async () => {
    try {
        await connectDatabase();

        app.listen(port, () => {
            console.info(`Bamatong API listening on http://localhost:${port}`);
        });
    } catch (error) {
        console.error('Unable to start server:', error.message);
        process.exit(1);
    }
};

startServer();
