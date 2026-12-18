import 'dotenv/config';
import { connectDB } from './config/db.ts';
import { createApiApp } from './app.ts';

const PORT = Number(process.env.PORT) || 5000;

async function startStandaloneBackend() {
  await connectDB();
  const app = createApiApp();
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`MyTasks standalone API running on http://0.0.0.0:${PORT}`);
  });
}

startStandaloneBackend().catch((err) => {
  console.error('Failed to start backend server:', err);
  process.exit(1);
});
