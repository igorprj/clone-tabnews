import migrationRunner from "node-pg-migrate";
import { join } from "node:path";
import database from "infra/database.js";
import { error } from "node:console";

export default async function migrations(request, response) {
  const allowedMethods = ["GET", "POST"];
  if (!allowedMethods.includes(request.method)) {
    return response.status(405).json({
      error: "Method `${request.method}` not allowed",
    });
  }

  let dbClient;

  try {
    dbClient = await database.getNewClient();
    const defaultMigration = {
      dbClient: dbClient,
      dryRun: true,
      dir: join("infra", "migrations"),
      direction: "up",
      verbose: true,
      migrationsTable: "pgmigrations",
    };

    if (request.method === "GET") {
      const pendingMigration = await migrationRunner(defaultMigration);
      return response.status(200).json(pendingMigration);
    }

    if (request.method === "POST") {
      const migratedMigration = await migrationRunner({
        ...defaultMigration,
        dryRun: false,
      });

      if (migratedMigration.length > 0) {
        console.log(migratedMigration);
        return response.status(201).json(migratedMigration);
      }

      return response.status(200).json(migratedMigration);
    }
  } catch (error) {
    console.error(error);
    throw error;
  } finally {
    await dbClient.end();
  }
}
