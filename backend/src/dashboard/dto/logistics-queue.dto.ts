import { ApiProperty } from '@nestjs/swagger';
import { BilletStatus } from '../../billets/entities/billet.entity';
import { TripStatus } from '../../logistics/entities/trip.entity';
import { MachineStatus } from '../../logistics/entities/machine.entity';

export class QueueBilletDto {
  @ApiProperty()
  id!: string;

  @ApiProperty({ nullable: true })
  barcode?: string | null;

  @ApiProperty({ enum: BilletStatus })
  status!: BilletStatus;

  @ApiProperty()
  massKg!: number;

  @ApiProperty()
  volumeM3!: number;

  @ApiProperty({ nullable: true })
  alloyName?: string | null;
}

export class QueueTripDto {
  @ApiProperty()
  id!: string;

  @ApiProperty({ enum: TripStatus })
  status!: TripStatus;

  @ApiProperty()
  origin!: string;

  @ApiProperty()
  destination!: string;

  @ApiProperty()
  plannedDepartureAt!: Date;
}

export class QueueMachineDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  registrationNumber!: string;

  @ApiProperty()
  machineType!: string;

  @ApiProperty({ enum: MachineStatus })
  status!: MachineStatus;
}

export class LogisticsQueueDto {
  @ApiProperty({ type: [QueueBilletDto] })
  billetsWaitingForShipment!: QueueBilletDto[];

  @ApiProperty({ type: [QueueTripDto] })
  tripsPlannedOrApproved!: QueueTripDto[];

  @ApiProperty({ type: [QueueMachineDto] })
  availableMachines!: QueueMachineDto[];
}
