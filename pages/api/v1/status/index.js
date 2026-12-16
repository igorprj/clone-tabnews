import database from "infra/database.js";

async function status(request, response) {
  const updateAt = new Date().toISOString();

  const databaseVersionResult = await database.query("SHOW server_version;");
  const databaseVersionValue = databaseVersionResult.rows[0].server_version;

  const maxConnection = await database.query("SHOW max_connections;");
  const maxConnectionValue = maxConnection.rows[0].max_connections;

  const databaseName = process.env.POSTGRES_DATABASE;
  const databaseOpenedConnections = await database.query({
    text: "SELECT count(*) FROM pg_stat_activity WHERE datname = $1 AND state = 'active';",
    values: [databaseName],
  });

  const databaseOpenedConnectionsValue =
    databaseOpenedConnections.rows[0].count;

  console.log(databaseOpenedConnectionsValue);

  response.status(200).json({
    update_at: updateAt,
    dependecies: {
      database: {
        version: databaseVersionValue,
        max_connections: parseInt(maxConnectionValue),
        opened_connections: parseInt(databaseOpenedConnectionsValue),
      },
    },
  });
}

export default status;
