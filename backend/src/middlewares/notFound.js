import { HTTP_STATUS } from '../constants/httpStatus.js';
import { AppError } from '../utils/AppError.js';

export const notFound = (req, res, next) => {
    next(new AppError(`Route ${req.method} ${req.originalUrl} was not found`, HTTP_STATUS.NOT_FOUND));
};
