// Global error handler
app.use((err: any, req: any, res: any, next: any) => {
  console.error('Error:', err.stack)
  
  const status = err.status || 500
  const message = err.message || 'Internal server error'
  
  res.status(status).json({
    success: false,
    message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  })
})

// 404 handler
app.use('*', (req: any, res: any) => {
  res.status(404).json({ message: `Route ${req.originalUrl} not found` })
})
