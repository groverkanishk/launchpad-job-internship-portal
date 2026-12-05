export function notFound(req, res, _next) {
  res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.originalUrl}` });
}

export function errorHandler(error, _req, res, _next) {
  let status = error.status || (error.name === 'ValidationError' ? 400 : 500);
  let message = error.message || 'Something went wrong.';
  if (error.code === 'LIMIT_FILE_SIZE') { status = 413; message = 'The PDF must be 5 MB or smaller.'; }
  if (error.message === 'Please upload your resume as a PDF file.') status = 400;
  if (error.code === 11000) message = 'A record with this value already exists.';
  if (error.name === 'CastError') message = 'The requested record could not be found.';
  if (status >= 500) console.error(error);
  res.status(status).json({ success: false, message });
}
