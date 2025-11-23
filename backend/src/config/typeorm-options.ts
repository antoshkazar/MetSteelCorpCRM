import { DataSourceOptions } from 'typeorm';

export interface TypeOrmEnv {
  DATABASE_HOST?: string;
  DATABASE_PORT?: string;
  DATABASE_USER?: string;
  DATABASE_PASSWORD?: string;
  DATABASE_NAME?: string;
  DATABASE_LOGGING?: string;
  DATABASE_SYNC?: string;
  DATABASE_SSL?: string;
}

export const buildTypeOrmOptions = (env: TypeOrmEnv): DataSourceOptions => {
  const baseDir = __dirname;
  const dirPattern = `${baseDir}/../**/*.entity.{ts,js}`;
  const migrationsPattern = `${baseDir}/../migrations/*.{ts,js}`;

  return {
    type: 'postgres',
    host: env.DATABASE_HOST ?? 'localhost',
    port: Number(env.DATABASE_PORT ?? '5432'),
    username: env.DATABASE_USER ?? 'postgres',
    password: env.DATABASE_PASSWORD ?? 'postgres',
    database: env.DATABASE_NAME ?? 'postgres',
    synchronize: (env.DATABASE_SYNC ?? 'false').toLowerCase() === 'true',
    logging: (env.DATABASE_LOGGING ?? 'false').toLowerCase() === 'true',
    ssl: (env.DATABASE_SSL ?? 'false').toLowerCase() === 'true',
    entities: [dirPattern],
    migrations: [migrationsPattern],
    migrationsTableName: 'migrations',
  };
};
