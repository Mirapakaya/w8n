export const globalErrorHandler = (err, req, res, next) => {
  console.error('[Global Error]', err);
  res.status(500).json({ error: 'Service Stabilizing...', success: false });
};

export const notFoundHandler = (req, res) => {
  // If it's an API route, return 404 JSON
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ error: 'Not Found', success: false });
  }
  // Otherwise, redirect to home
  res.redirect('/');
};
