import "dotenv/config";
import { buildApp } from "./app";
import { loadConfig } from "./config/env";

async function main(): Promise<void> {
  const config = loadConfig();

  let app;
  try {
    app = await buildApp({ config });
  } catch (error) {
    console.error("Failed to initialise the API server.", error);
    process.exit(1);
  }

  const shutdown = async (signal: string): Promise<void> => {
    app.log.info({ signal }, "Shutting down API server");
    await app.close();
    process.exit(0);
  };

  process.on("SIGINT", () => void shutdown("SIGINT"));
  process.on("SIGTERM", () => void shutdown("SIGTERM"));

  try {
    await app.listen({ port: config.port, host: config.host });
  } catch (error) {
    app.log.error({ err: error }, "Failed to start API server");
    process.exit(1);
  }
}

void main();
