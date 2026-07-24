const test = require('node:test');
const assert = require('node:assert/strict');
const { resolveDatabaseConfig } = require('../src/db');

test('resolveDatabaseConfig uses postgres when a connection string is provided', () => {
  const config = resolveDatabaseConfig({
    dbClient: 'postgres',
    databaseUrl: 'postgres://user:pass@localhost:5432/asistencia',
  });

  assert.equal(config.client, 'postgres');
  assert.equal(config.connectionString, 'postgres://user:pass@localhost:5432/asistencia');
});

test('resolveDatabaseConfig uses postgres when a connection string is provided even without DB_CLIENT', () => {
  const config = resolveDatabaseConfig({ databaseUrl: 'postgres://user:pass@localhost:5432/asistencia' });

  assert.equal(config.client, 'postgres');
  assert.equal(config.connectionString, 'postgres://user:pass@localhost:5432/asistencia');
});

test('resolveDatabaseConfig defaults to sqlite when postgres is not configured', () => {
  const config = resolveDatabaseConfig({ dbClient: 'sqlite' });

  assert.equal(config.client, 'sqlite');
  assert.equal(config.connectionString, '');
});
