module.exports = (err, req, res, next) => {
  const status = err.status || (err.name === 'ValidationError' ? 400 : err.code === 11000 ? 409 : 500);
  if (process.env.NODE_ENV !== 'production') console.error(err);
  res.status(status).json({ message: status === 500 && process.env.NODE_ENV === 'production' ? 'Server error' : err.message || 'Server error' });
};
