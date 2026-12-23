import { HTTP_STATUS } from '../constants/httpStatus.js';

export const errorHandler = (error, req, res, next) => {
    const statusCode = error.statusCode || HTTP_STATUS.INTERNAL_SERVER_ERROR;
    const isProduction = process.env.NODE_ENV === 'production';

    if (!isProduction) {
        console.error(error);
    }

    res.status(statusCode).json({
        success: false,
        message: statusCode >= HTTP_STATUS.INTERNAL_SERVER_ERROR && isProduction
            ? 'Internal server error'
            : error.message || 'Internal server error',
        errors: error.errors || [],
    });
};
