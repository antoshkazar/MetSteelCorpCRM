import { ConfigService } from '@nestjs/config';
import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { buildTypeOrmOptions, TypeOrmEnv } from './typeorm-options';

export const typeOrmConfig = (
  configService: ConfigService,
): TypeOrmModuleOptions => {
  const env: TypeOrmEnv = {
    DATABASE_HOST: configService.get<string>('DATABASE_HOST'),
    DATABASE_PORT: configService.get<string>('DATABASE_PORT'),
    DATABASE_USER: configService.get<string>('DATABASE_USER'),
    DATABASE_PASSWORD: configService.get<string>('DATABASE_PASSWORD'),
    DATABASE_NAME: configService.get<string>('DATABASE_NAME'),
    DATABASE_LOGGING: configService.get<string>('DATABASE_LOGGING'),
    DATABASE_SYNC: configService.get<string>('DATABASE_SYNC'),
    DATABASE_SSL: configService.get<string>('DATABASE_SSL'),
  };

  return {
    ...buildTypeOrmOptions(env),
    autoLoadEntities: true,
  };
};

export default typeOrmConfig;
