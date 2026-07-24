const path = require('path');
const sqlite3 = require('sqlite3').verbose();
const { Pool } = require('pg');

function resolveDatabaseConfig(overrides = {}) {
  const databaseUrl = overrides.databaseUrl || process.env.DATABASE_URL || '';
  const rawClient = overrides.dbClient || process.env.DB_CLIENT || '';
  const wantsPostgres = Boolean(databaseUrl) || (rawClient && rawClient.toLowerCase().includes('post'));
  const dbClient = wantsPostgres ? 'postgres' : 'sqlite';

  return {
    client: dbClient,
    connectionString: databaseUrl,
  };
}

function getDatabaseDriverConfig() {
  return resolveDatabaseConfig();
}

function toPostgresQuery(sql, params = []) {
  let index = 0;
  const normalized = sql.replace(/\?/g, () => {
    index += 1;
    return `$${index}`;
  });
  return { sql: normalized, params };
}

function createDatabase(overrides = {}) {
  const config = resolveDatabaseConfig(overrides);

  if (config.client === 'postgres' && config.connectionString) {
    const pool = new Pool({ connectionString: config.connectionString });
    let pendingOperation = Promise.resolve();

    const queueOperation = (operation) => {
      const nextOperation = pendingOperation.then(operation, operation);
      pendingOperation = nextOperation.catch(() => undefined);
      return nextOperation;
    };

    return {
      type: 'postgres',
      config,
      serialize(fn) {
        return queueOperation(() => Promise.resolve().then(() => fn()));
      },
      run(sql, params = [], callback) {
        return queueOperation(() => {
          const query = toPostgresQuery(sql, params);
          return pool.query(query.sql, query.params).then((result) => {
            const context = {
              lastID: result.rows?.[0]?.id ?? null,
              changes: result.rowCount ?? 0,
            };
            if (typeof callback === 'function') {
              callback.call(context, null, result);
            }
            return context;
          }).catch((error) => {
            if (typeof callback === 'function') {
              callback.call({ lastID: null, changes: 0 }, error);
            }
            throw error;
          });
        });
      },
      get(sql, params = [], callback) {
        return queueOperation(() => {
          const query = toPostgresQuery(sql, params);
          return pool.query(query.sql, query.params).then((result) => {
            const row = result.rows?.[0];
            if (typeof callback === 'function') {
              callback(null, row);
            }
            return row;
          }).catch((error) => {
            if (typeof callback === 'function') {
              callback(error);
            }
            throw error;
          });
        });
      },
      all(sql, params = [], callback) {
        return queueOperation(() => {
          const query = toPostgresQuery(sql, params);
          return pool.query(query.sql, query.params).then((result) => {
            if (typeof callback === 'function') {
              callback(null, result.rows);
            }
            return result.rows;
          }).catch((error) => {
            if (typeof callback === 'function') {
              callback(error);
            }
            throw error;
          });
        });
      },
      close(callback) {
        return queueOperation(() => pool.end().then(() => {
          if (typeof callback === 'function') {
            callback(null);
          }
        }).catch((error) => {
          if (typeof callback === 'function') {
            callback(error);
          }
          throw error;
        }));
      },
    };
  }

  const sqlitePath = overrides.sqlitePath || path.join(__dirname, '..', 'data', 'attendance.db');
  const sqliteDb = new sqlite3.Database(sqlitePath, (err) => {
    if (err) {
      throw err;
    }
  });

  return {
    type: 'sqlite',
    config,
    serialize(fn) {
      return sqliteDb.serialize(() => fn());
    },
    run(sql, params = [], callback) {
      return sqliteDb.run(sql, params, function (err) {
        if (typeof callback === 'function') {
          callback.call(this, err);
        }
      });
    },
    get(sql, params = [], callback) {
      return sqliteDb.get(sql, params, (err, row) => {
        if (typeof callback === 'function') {
          callback(err, row);
        }
      });
    },
    all(sql, params = [], callback) {
      return sqliteDb.all(sql, params, (err, rows) => {
        if (typeof callback === 'function') {
          callback(err, rows);
        }
      });
    },
    close(callback) {
      return sqliteDb.close((err) => {
        if (typeof callback === 'function') {
          callback(err);
        }
      });
    },
  };
}

module.exports = {
  resolveDatabaseConfig,
  getDatabaseDriverConfig,
  createDatabase,
};
