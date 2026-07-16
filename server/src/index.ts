import app from './app';
import config from './config';

const PORT = config.port;

app.listen(PORT, () => {
  console.log(`🏀 Basketball Court Server running on http://localhost:${PORT}`);
  console.log(`📝 API docs: http://localhost:${PORT}/api/health`);
});
