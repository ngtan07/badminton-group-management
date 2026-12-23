import mongoose from 'mongoose';

export const getDatabaseStatus = () => mongoose.connection.readyState;

export const connectDatabase = async () => {
    const { MONGO_URI } = process.env;

    if (!MONGO_URI) {
        console.warn('MONGO_URI is not configured. Starting API without a database connection.');
        return;
    }

    try {
        await mongoose.connect(MONGO_URI);
        console.info(`MongoDB connected: ${mongoose.connection.host}`);
    } catch (error) {
        console.error('MongoDB connection failed:', error.message);
        throw error;
    }
};
