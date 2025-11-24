import { writeFileSync } from 'fs';
import { join } from 'path';
import { NestFactory } from '@nestjs/core';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from '../app.module';

async function generate() {
  const app = await NestFactory.create(AppModule, { logger: ['error', 'warn'] });

  const config = new DocumentBuilder()
    .setTitle('Steel Plant API')
    .setDescription('REST API for smelting, warehouse, logistics, and orders')
    .setVersion('1.0.0')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  const outputPath = join(__dirname, '..', '..', 'openapi.json');
  writeFileSync(outputPath, JSON.stringify(document, null, 2), { encoding: 'utf-8' });
  await app.close();
  // eslint-disable-next-line no-console
  console.log(`OpenAPI specification exported to ${outputPath}`);
}

generate().catch((err) => {
  // eslint-disable-next-line no-console
  console.error('Failed to export OpenAPI document', err);
  process.exit(1);
});
