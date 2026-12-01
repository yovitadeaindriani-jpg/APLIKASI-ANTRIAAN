import { createApp } from "./app.js";
import { config } from "./config/index.js";
import { connectDatabase, closeDatabase } from "./config/database.js";

try {
  await connectDatabase();
} catch (galat) {
  console.error("[queueapp] tidak dapat terhubung ke database:", galat.message);
  console.error(
    "[queueapp] periksa DB_HOST, DB_USER, dan DB_PASSWORD di berkas .env,",
  );
  console.error("[queueapp] lalu pastikan container mysql sudah berjalan.");
  process.exit(1);
}

const app = createApp();

const server = app.listen(config.port, () => {
  console.log(`[queueapp] API berjalan di port ${config.port}`);
});

async function tutupServer() {
  server.close(async () => {
    await closeDatabase();
    console.log("[queueapp] server dan database ditutup.");
    process.exit(0);
  });
}

process.on("SIGTERM", tutupServer);
process.on("SIGINT", tutupServer);
