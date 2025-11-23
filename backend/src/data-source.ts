import 'dotenv/config';
import { DataSource } from 'typeorm';
import { buildTypeOrmOptions, TypeOrmEnv } from './config/typeorm-options';

const env = process.env as TypeOrmEnv;

const AppDataSource = new DataSource(buildTypeOrmOptions(env));

export default AppDataSource;
