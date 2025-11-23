import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

@ApiTags('health')
@Controller('health')
export class HealthController {
  @Get()
  @ApiOperation({ summary: 'Simple service availability check' })
  @ApiResponse({
    status: 200,
    description: 'Service is ready',
    schema: { example: { status: 'ok' } },
  })
  getHealth() {
    return { status: 'ok' };
  }
}
