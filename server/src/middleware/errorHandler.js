const errorHandler = (err, req, res, next) => {
  console.error('Error:', err);
  
  let statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  let message = err.message || 'Internal Server Error';
  let errors = null;
  
  if (err.name === 'ValidationError') {
    statusCode = 400;
    errors = {};
    Object.keys(err.errors).forEach(field => {
      errors[field] = err.errors[field].message;
    });
    message = 'Validation error';
  }
  
  if (err.code === 11000) {
    statusCode = 400;
    const field = Object.keys(err.keyValue)[0];
    message = `${field} already exists`;
  }
  
  if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid ${err.path}: ${err.value}`;
  }
  
  if (err.type === 'entity.too.large') {
    statusCode = 413;
    message = 'File too large. Maximum file size is 50MB.';
  }
  
  if (err.message && err.message.includes('file format')) {
    statusCode = 400;
    message = err.message;
  }
  
  res.status(statusCode).json({
    success: false,
    message,
    errors,
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
  });
};

module.exports = errorHandler;
