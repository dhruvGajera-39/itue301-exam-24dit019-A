function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);

  if (error.code === 11000) {
    const message = error.keyPattern?.email
      ? 'An account with this email already exists'
      : 'A record with these details already exists';
    return res.status(409).json({ success: false, message });
  }

  if (error.name === 'ValidationError' || error.name === 'CastError') {
    return res.status(400).json({ success: false, message: error.message });
  }

  if (error instanceof SyntaxError && error.status === 400 && 'body' in error) {
    return res.status(400).json({ success: false, message: 'Request body must contain valid JSON' });
  }

  const status = error.statusCode || 500;
  const message = status >= 500 ? 'An unexpected server error occurred' : error.message;
  console.error(error.message);
  return res.status(status).json({ success: false, message });
}

module.exports = errorHandler;
