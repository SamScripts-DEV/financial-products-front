import { createApp } from './app.ts';
import { env } from './config/env.ts';
import { openDatabase } from './db/connection.ts';

const app = createApp(openDatabase(env.dbPath));

app.listen(env.port, (error?: Error) => {
  if (error) {
    throw error;
  }
  process.stdout.write(`API listening on http://localhost:${env.port}\n`);
});
