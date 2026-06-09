class AppError extends Error {
  constructor(message, statusCode = 500, code = 'INTERNAL') {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
  }
}

class ValidationError extends AppError {
  constructor(message) { super(message, 400, 'VALIDATION'); }
}
class AuthError extends AppError {
  constructor(message = 'לא מורשה') { super(message, 401, 'UNAUTHORIZED'); }
}
class ForbiddenError extends AppError {
  constructor(message = 'אין הרשאה') { super(message, 403, 'FORBIDDEN'); }
}
class NotFoundError extends AppError {
  constructor(message = 'לא נמצא') { super(message, 404, 'NOT_FOUND'); }
}
class ConflictError extends AppError {
  constructor(message) { super(message, 409, 'CONFLICT'); }
}

function errorHandler(err, req, res, _next) {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({ error: { message: err.message, code: err.code } });
  }
  console.error('[unhandled]', err);
  res.status(500).json({ error: { message: 'שגיאת שרת', code: 'INTERNAL' } });
}

function asyncHandler(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
}

module.exports = {
  AppError, ValidationError, AuthError, ForbiddenError, NotFoundError, ConflictError,
  errorHandler, asyncHandler,
};
