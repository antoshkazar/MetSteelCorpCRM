import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { WarehouseEntity } from './entities/warehouse.entity';
import { WarehouseZoneEntity } from './entities/warehouse-zone.entity';
import {
  WarehouseCellEntity,
  WarehouseCellStatus,
} from './entities/warehouse-cell.entity';
import {
  PlacementHistoryAction,
  PlacementHistoryEntity,
} from './entities/placement-history.entity';
import { CreateWarehouseDto } from './dto/create-warehouse.dto';
import { UpdateWarehouseDto } from './dto/update-warehouse.dto';
import { CreateWarehouseZoneDto } from './dto/create-warehouse-zone.dto';
import { UpdateWarehouseZoneDto } from './dto/update-warehouse-zone.dto';
import { CreateWarehouseCellDto } from './dto/create-warehouse-cell.dto';
import { UpdateWarehouseCellDto } from './dto/update-warehouse-cell.dto';
import { PlaceBilletDto, MoveBilletToZoneDto } from './dto/place-billet.dto';
import { BilletsService } from '../billets/billets.service';
import { BilletEntity, BilletStatus } from '../billets/entities/billet.entity';
import { UserEntity } from '../users/entities/user.entity';
import { PlacementSuggestionRequestDto } from './dto/placement-suggestion-request.dto';
import { PlacementSuggestionResponseDto } from './dto/placement-suggestion-response.dto';
import {
  BilletPlacementSuggestion,
  PlacementCoordinates,
} from './interfaces/billet-placement-suggestion.interface';
import { CellUtilizationSummary } from './interfaces/cell-utilization.interface';
import { ApplyPlacementDto } from './dto/apply-placement.dto';
import {
  ApplyPlacementResponseDto,
  SkippedPlacementDto,
} from './dto/apply-placement-response.dto';
import { TripEntity } from '../logistics/entities/trip.entity';

export interface AuthUser {
  userId: string;
}

interface CellPlacementState {
  cell: WarehouseCellEntity;
  freeMassKg: number;
  maxMassKg: number;
  freeVolumeMm3: number;
  totalVolumeMm3: number;
  cursorX: number;
  cursorY: number;
  cursorZ: number;
  rowMaxWidth: number;
  layerMaxHeight: number;
  placedCount: number;
}

@Injectable()
export class WarehousesService {
  constructor(
    @InjectRepository(WarehouseEntity)
    private readonly warehouseRepo: Repository<WarehouseEntity>,
    @InjectRepository(WarehouseZoneEntity)
    private readonly zoneRepo: Repository<WarehouseZoneEntity>,
    @InjectRepository(WarehouseCellEntity)
    private readonly cellRepo: Repository<WarehouseCellEntity>,
    @InjectRepository(PlacementHistoryEntity)
    private readonly historyRepo: Repository<PlacementHistoryEntity>,
    @InjectRepository(BilletEntity)
    private readonly billetRepo: Repository<BilletEntity>,
    @InjectRepository(UserEntity)
    private readonly userRepo: Repository<UserEntity>,
    private readonly billetsService: BilletsService,
  ) {}

  async listWarehouses(): Promise<WarehouseEntity[]> {
    // Load zones + cells so the frontend sees the full structure in one call
    const warehouses = await this.warehouseRepo
      .createQueryBuilder('warehouse')
      .leftJoinAndSelect('warehouse.zones', 'zone')
      .leftJoinAndSelect('zone.cells', 'cell')
      .orderBy('warehouse.name', 'ASC')
      .addOrderBy('zone.code', 'ASC')
      .addOrderBy('cell.code', 'ASC')
      .getMany();

    // Подсчитываем количество болванок в каждой ячейке
    if (warehouses.length > 0) {
      const allCellIds = warehouses.flatMap((w) =>
        w.zones?.flatMap((z) => z.cells?.map((c) => c.id) ?? []) ?? [],
      );
      if (allCellIds.length > 0) {
        const billetCounts = await this.billetRepo
          .createQueryBuilder('billet')
          .select('billet.current_cell_id', 'cellId')
          .addSelect('COUNT(*)', 'count')
          .where('billet.current_cell_id IN (:...cellIds)', { cellIds: allCellIds })
          .groupBy('billet.current_cell_id')
          .getRawMany();

        const countMap = new Map<string, number>();
        billetCounts.forEach((row) => {
          countMap.set(row.cellId, parseInt(row.count, 10));
        });

        warehouses.forEach((w) => {
          w.zones?.forEach((z) => {
            z.cells?.forEach((c) => {
              (c as any).placedBilletsCount = countMap.get(c.id) ?? 0;
            });
          });
        });
      }
    }

    this.stripCyclicLinks(warehouses);
    return warehouses;
  }

  async getWarehouse(id: string): Promise<WarehouseEntity> {
    const warehouse = await this.warehouseRepo
      .createQueryBuilder('warehouse')
      .leftJoinAndSelect('warehouse.zones', 'zone')
      .leftJoinAndSelect('zone.cells', 'cell')
      .where('warehouse.id = :id', { id })
      .orderBy('zone.code', 'ASC')
      .addOrderBy('cell.code', 'ASC')
      .getOne();
    if (!warehouse) {
      throw new NotFoundException('Warehouse not found');
    }

    // Подсчитываем количество болванок в каждой ячейке
    const allCellIds = warehouse.zones?.flatMap((z) => z.cells?.map((c) => c.id) ?? []) ?? [];
    if (allCellIds.length > 0) {
      const billetCounts = await this.billetRepo
        .createQueryBuilder('billet')
        .select('billet.current_cell_id', 'cellId')
        .addSelect('COUNT(*)', 'count')
        .where('billet.current_cell_id IN (:...cellIds)', { cellIds: allCellIds })
        .groupBy('billet.current_cell_id')
        .getRawMany();

      const countMap = new Map<string, number>();
      billetCounts.forEach((row) => {
        countMap.set(row.cellId, parseInt(row.count, 10));
      });

      warehouse.zones?.forEach((z) => {
        z.cells?.forEach((c) => {
          (c as any).placedBilletsCount = countMap.get(c.id) ?? 0;
        });
      });
    }

    this.stripCyclicLinks([warehouse]);
    return warehouse;
  }

  async createWarehouse(dto: CreateWarehouseDto): Promise<WarehouseEntity> {
    const entity = this.warehouseRepo.create(dto);
    return this.warehouseRepo.save(entity);
  }

  async updateWarehouse(
    id: string,
    dto: UpdateWarehouseDto,
  ): Promise<WarehouseEntity> {
    const warehouse = await this.getWarehouse(id);
    Object.assign(warehouse, dto);
    return this.warehouseRepo.save(warehouse);
  }

  async deleteWarehouse(id: string): Promise<void> {
    const res = await this.warehouseRepo.delete(id);
    if (!res.affected) {
      throw new NotFoundException('Warehouse not found');
    }
  }

  async createZone(
    warehouseId: string,
    dto: CreateWarehouseZoneDto,
  ): Promise<WarehouseZoneEntity> {
    const warehouse = await this.getWarehouse(warehouseId);
    const zone = this.zoneRepo.create({
      ...dto,
      warehouse,
    });
    return this.zoneRepo.save(zone);
  }

  async listZones(warehouseId: string): Promise<WarehouseZoneEntity[]> {
    await this.getWarehouse(warehouseId);
    const zones = await this.zoneRepo.find({
      where: { warehouse: { id: warehouseId } as WarehouseEntity },
      relations: ['warehouse', 'cells'],
      order: { code: 'ASC' },
    });
    zones.forEach((zone) =>
      zone.cells?.forEach(
        (cell) => ((cell as Partial<WarehouseCellEntity>).zone = undefined),
      ),
    );
    return zones;
  }

  async getZone(id: string): Promise<WarehouseZoneEntity> {
    const zone = await this.zoneRepo.findOne({
      where: { id },
      relations: ['warehouse', 'cells'],
    });
    if (!zone) throw new NotFoundException('Zone not found');
    zone.cells?.forEach(
      (cell) => ((cell as Partial<WarehouseCellEntity>).zone = undefined),
    );
    return zone;
  }

  async updateZone(
    id: string,
    dto: UpdateWarehouseZoneDto,
  ): Promise<WarehouseZoneEntity> {
    const zone = await this.getZone(id);
    Object.assign(zone, dto);
    return this.zoneRepo.save(zone);
  }

  async deleteZone(id: string): Promise<void> {
    const res = await this.zoneRepo.delete(id);
    if (!res.affected) throw new NotFoundException('Zone not found');
  }

  async createCell(
    zoneId: string,
    dto: CreateWarehouseCellDto,
  ): Promise<WarehouseCellEntity> {
    const zone = await this.getZone(zoneId);
    const cell = this.cellRepo.create({
      ...dto,
      zone,
      currentLoadKg: 0,
      currentVolumeM3: 0,
    });
    return this.cellRepo.save(cell);
  }

  async getCell(id: string): Promise<WarehouseCellEntity> {
    const cell = await this.cellRepo.findOne({ where: { id } });
    if (!cell) throw new NotFoundException('Cell not found');
    return cell;
  }

  async updateCell(
    id: string,
    dto: UpdateWarehouseCellDto,
  ): Promise<WarehouseCellEntity> {
    const cell = await this.getCell(id);
    Object.assign(cell, dto);
    return this.cellRepo.save(cell);
  }

  async deleteCell(id: string): Promise<void> {
    const res = await this.cellRepo.delete(id);
    if (!res.affected) throw new NotFoundException('Cell not found');
  }

  async listCellContents(cellId: string): Promise<BilletEntity[]> {
    await this.getCell(cellId);
    return this.billetRepo.find({
      where: { currentCell: { id: cellId } as WarehouseCellEntity },
      relations: ['currentZone', 'currentCell'],
      order: { createdAt: 'DESC' },
    });
  }

  async listZoneContents(zoneId: string): Promise<BilletEntity[]> {
    await this.getZone(zoneId);
    return this.billetRepo.find({
      where: {
        currentZone: { id: zoneId } as WarehouseZoneEntity,
      },
      relations: ['currentZone', 'currentCell'],
      order: { createdAt: 'DESC' },
    });
  }

  async placeBilletInCell(
    cellId: string,
    dto: PlaceBilletDto,
    user: AuthUser,
  ): Promise<BilletEntity> {
    const cell = await this.getCell(cellId);
    const billet = await this.billetsService.getById(dto.billetId);
    const fromCell = billet.currentCell;
    const fromZone = billet.currentZone;

    if (fromCell && fromCell.id === cellId) {
      throw new BadRequestException('Billet already in this cell');
    }

    this.ensureCellCapacity(cell, billet, fromCell);

    await this.adjustCellLoad(
      fromCell,
      -Number(billet.massKg),
      -this.calcBilletVolume(billet),
    );
    await this.adjustCellLoad(
      cell,
      Number(billet.massKg),
      this.calcBilletVolume(billet),
    );

    billet.currentCell = cell;
    billet.currentZone = cell.zone;
    billet.positionXmm = dto.positionXmm ?? 0;
    billet.positionYmm = dto.positionYmm ?? 0;
    billet.positionZmm = dto.positionZmm ?? 0;
    
    // Обновляем статус: если болванка была на охлаждении и впервые попадает в склад → статус → на складе
    // Если болванка уже на складе и просто переезжает между ячейками — статус остаётся на складе
    if (billet.status === BilletStatus.COOLING) {
      billet.status = BilletStatus.ON_WAREHOUSE;
    }
    // Если статус уже ON_WAREHOUSE, оставляем его как есть
    
    const savedBillet = await this.billetRepo.save(billet);

    await this.saveHistory(savedBillet, {
      fromCell,
      fromZone,
      toCell: cell,
      toZone: cell.zone,
      userId: user.userId,
      comment: dto.comment,
      toPositionX: savedBillet.positionXmm ?? null,
      toPositionY: savedBillet.positionYmm ?? null,
      toPositionZ: savedBillet.positionZmm ?? null,
      action: PlacementHistoryAction.MOVE_CELL,
    });

    return savedBillet;
  }

  async moveBilletToZone(
    zoneId: string,
    dto: MoveBilletToZoneDto,
    user: AuthUser,
  ): Promise<BilletEntity> {
    const zone = await this.getZone(zoneId);
    const billet = await this.billetsService.getById(dto.billetId);
    const fromCell = billet.currentCell;
    const fromZone = billet.currentZone;

    await this.adjustCellLoad(
      fromCell,
      -Number(billet.massKg),
      -this.calcBilletVolume(billet),
    );

    billet.currentZone = zone;
    billet.currentCell = null;
    billet.positionXmm = null;
    billet.positionYmm = null;
    billet.positionZmm = null;
    const savedBillet = await this.billetRepo.save(billet);

    await this.saveHistory(savedBillet, {
      fromCell,
      fromZone,
      toCell: null,
      toZone: zone,
      userId: user.userId,
      comment: dto.comment,
      toPositionX: null,
      toPositionY: null,
      toPositionZ: null,
      action: PlacementHistoryAction.MOVE_ZONE,
    });

    return savedBillet;
  }

  async getPlacementHistory(
    billetId: string,
  ): Promise<PlacementHistoryEntity[]> {
    return this.historyRepo.find({
      where: { billet: { id: billetId } as BilletEntity },
      relations: ['fromZone', 'toZone', 'fromCell', 'toCell', 'user', 'trip'],
      order: { timestamp: 'DESC' },
    });
  }

  async suggestPlacement(
    dto: PlacementSuggestionRequestDto,
  ): Promise<PlacementSuggestionResponseDto> {
    if (!dto.zoneId && !dto.warehouseId) {
      throw new BadRequestException('zoneId or warehouseId is required');
    }

    // Загружаем болванки с их текущим размещением (currentCell и currentZone)
    // Включаем связи zone и warehouse для проверки текущего размещения
    const billets = await this.billetRepo.find({
      where: { id: In(dto.billetIds) },
      relations: [
        'currentCell',
        'currentCell.zone',
        'currentCell.zone.warehouse',
        'currentZone',
      ],
    });

    if (!billets.length) {
      throw new NotFoundException('No billets found for provided ids');
    }

    const cells = await this.loadCellsForSuggestion(dto);
    if (!cells.length) {
      throw new NotFoundException('No cells available for placement');
    }

    const cellStates = cells
      .filter(
        (cell) =>
          cell.status !== WarehouseCellStatus.BLOCKED &&
          Number(cell.maxLoadKg ?? 0) > 0,
      )
      .map((cell) => this.createCellPlacementState(cell));

    if (!cellStates.length) {
      throw new NotFoundException('All cells are blocked or overloaded');
    }

    const sortedBillets = [...billets].sort(
      (a, b) => this.calcBilletVolumeMm3(b) - this.calcBilletVolumeMm3(a),
    );

    const suggestions: BilletPlacementSuggestion[] = [];

    for (const billet of sortedBillets) {
      // Пропускаем болванки, которые уже находятся в ячейке
      // (они уже размещены и не нуждаются в новом размещении)
      if (billet.currentCell) {
        // Проверяем, находится ли эта ячейка в целевом складе/зоне
        const targetZoneId = dto.zoneId;
        const targetWarehouseId = dto.warehouseId;
        
        const isInTargetArea = targetZoneId
          ? billet.currentCell.zone?.id === targetZoneId
          : targetWarehouseId
            ? billet.currentCell.zone?.warehouse?.id === targetWarehouseId
            : false;
        
        if (isInTargetArea) {
          // Болванка уже находится в целевой области - пропускаем
          suggestions.push({
            billetId: billet.id,
            status: 'SKIPPED',
            reason: `Billet already placed in cell ${billet.currentCell.code}`,
          });
          continue;
        }
      }
      
      const state = cellStates.find((candidate) =>
        this.canFitBilletInCell(billet, candidate),
      );

      if (!state) {
        suggestions.push({
          billetId: billet.id,
          status: 'SKIPPED',
          reason: 'No cell with enough capacity or geometry',
        });
        continue;
      }

      const position = this.tryPlaceBilletInCell(billet, state);
      if (!position) {
        suggestions.push({
          billetId: billet.id,
          status: 'SKIPPED',
          reason: 'Unable to allocate coordinates in candidate cells',
        });
        continue;
      }

      suggestions.push({
        billetId: billet.id,
        status: 'PLACED',
        cellId: state.cell.id,
        position,
      });
    }

    const cellUtilization = cellStates.map((state) => ({
      cellId: state.cell.id,
      loadUtilization:
        state.maxMassKg === 0
          ? 0
          : Number((1 - state.freeMassKg / (state.maxMassKg || 1)).toFixed(3)),
      volumeUtilization:
        state.totalVolumeMm3 === 0
          ? 0
          : Number(
              (1 - state.freeVolumeMm3 / (state.totalVolumeMm3 || 1)).toFixed(
                3,
              ),
            ),
      placedBillets: state.placedCount,
    }));

    const response = new PlacementSuggestionResponseDto();
    response.suggestions = suggestions;
    response.cellUtilization = cellUtilization as CellUtilizationSummary[];
    return response;
  }

  async applyPlacement(dto: ApplyPlacementDto, user: AuthUser): Promise<ApplyPlacementResponseDto> {
    // Группируем размещения по ячейкам для валидации общей нагрузки
    const byCell = new Map<string, { cell: WarehouseCellEntity; billets: BilletEntity[] }>();
    
    // Загружаем все ячейки и болванки
    for (const assignment of dto.assignments) {
      if (!byCell.has(assignment.cellId)) {
        const cell = await this.getCell(assignment.cellId);
        byCell.set(assignment.cellId, { cell, billets: [] });
      }
      const billet = await this.billetsService.getById(assignment.billetId);
      byCell.get(assignment.cellId)!.billets.push(billet);
    }

    // Валидация: проверяем, что общая масса всех болванок не превысит максимальную нагрузку ячейки
    for (const [cellId, { cell, billets }] of byCell.entries()) {
      if (cell.status === WarehouseCellStatus.BLOCKED) {
        throw new BadRequestException(`Cell ${cell.code} is blocked`);
      }

      // Вычисляем массу болванок, которые будут добавлены (исключаем те, что уже в этой ячейке)
      let additionalMass = 0;
      for (const billet of billets) {
        // Если болванка уже в этой ячейке, её масса уже учтена в currentLoadKg
        if (billet.currentCell?.id !== cellId) {
          additionalMass += Number(billet.massKg);
        }
      }

      const currentLoad = Number(cell.currentLoadKg ?? 0);
      const available = Number(cell.maxLoadKg) - currentLoad;
      
      if (additionalMass > available) {
        throw new BadRequestException(
          `Cell ${cell.code} load exceeded. Available ${available.toFixed(2)} kg, required ${additionalMass.toFixed(2)} kg`,
        );
      }
    }

    // Размещаем болванки
    // Важно: размещаем последовательно, так как каждая операция обновляет состояние ячейки
    const results: BilletEntity[] = [];
    const skipped: SkippedPlacementDto[] = [];
    
    for (const assignment of dto.assignments) {
      // Перезагружаем ячейку и болванку перед каждым размещением, чтобы получить актуальное состояние
      const cell = await this.getCell(assignment.cellId);
      const billet = await this.billetsService.getById(assignment.billetId);
      
      // Дополнительная проверка перед размещением (на случай, если состояние изменилось)
      if (cell.status === WarehouseCellStatus.BLOCKED) {
        skipped.push({
          billetId: assignment.billetId,
          reason: `Cell ${cell.code} is blocked`,
        });
        continue;
      }
      
      // Проверяем, не находится ли болванка уже в этой ячейке
      if (billet.currentCell?.id === assignment.cellId) {
        skipped.push({
          billetId: assignment.billetId,
          reason: `Billet already in cell ${cell.code}`,
        });
        continue;
      }
      
      try {
        const placed = await this.placeBilletInCell(
          assignment.cellId,
          {
            billetId: assignment.billetId,
            positionXmm: assignment.positionXmm,
            positionYmm: assignment.positionYmm,
            positionZmm: assignment.positionZmm,
            comment: assignment.comment,
          },
          user,
        );
        results.push(placed);
      } catch (error) {
        // Если размещение не удалось, добавляем в пропущенные
        if (error instanceof BadRequestException) {
          skipped.push({
            billetId: assignment.billetId,
            reason: error.message,
          });
        } else {
          // Для других ошибок пробрасываем дальше
          throw error;
        }
      }
    }
    
    // Возвращаем результаты с информацией о пропущенных болванках
    const response = new ApplyPlacementResponseDto();
    response.placed = results;
    response.skipped = skipped;
    return response;
  }

  private async loadCellsForSuggestion(
    dto: PlacementSuggestionRequestDto,
  ): Promise<WarehouseCellEntity[]> {
    if (dto.zoneId) {
      return this.cellRepo.find({
        where: { zone: { id: dto.zoneId } as WarehouseZoneEntity },
        relations: ['zone', 'zone.warehouse'],
        order: { code: 'ASC' },
      });
    }

    return this.cellRepo
      .createQueryBuilder('cell')
      .leftJoinAndSelect('cell.zone', 'zone')
      .leftJoinAndSelect('zone.warehouse', 'warehouse')
      .where('zone.warehouse_id = :warehouseId', {
        warehouseId: dto.warehouseId,
      })
      .orderBy('zone.code', 'ASC')
      .addOrderBy('cell.code', 'ASC')
      .getMany();
  }

  private createCellPlacementState(
    cell: WarehouseCellEntity,
  ): CellPlacementState {
    const maxMassKg = Number(cell.maxLoadKg ?? 0);
    const totalVolumeMm3 =
      Math.max(cell.lengthMm, 0) *
      Math.max(cell.widthMm, 0) *
      Math.max(cell.heightMm, 0);
    const usedVolumeMm3 = Math.min(
      Number(cell.currentVolumeM3 ?? 0) * 1_000_000_000,
      totalVolumeMm3,
    );

    return {
      cell,
      maxMassKg,
      freeMassKg: Math.max(maxMassKg - Number(cell.currentLoadKg ?? 0), 0),
      totalVolumeMm3,
      freeVolumeMm3: Math.max(totalVolumeMm3 - usedVolumeMm3, 0),
      cursorX: 0,
      cursorY: 0,
      cursorZ: 0,
      rowMaxWidth: 0,
      layerMaxHeight: 0,
      placedCount: 0,
    };
  }

  private canFitBilletInCell(
    billet: BilletEntity,
    state: CellPlacementState,
  ): boolean {
    // Не предлагаем разместить болванку в ячейку, где она уже находится
    if (billet.currentCell?.id === state.cell.id) {
      return false;
    }
    
    if (Number(billet.massKg) > state.freeMassKg) return false;
    if (this.calcBilletVolumeMm3(billet) > state.freeVolumeMm3) return false;
    const cell = state.cell;
    return (
      billet.lengthMm <= cell.lengthMm &&
      billet.widthMm <= cell.widthMm &&
      billet.heightMm <= cell.heightMm
    );
  }

  private tryPlaceBilletInCell(
    billet: BilletEntity,
    state: CellPlacementState,
  ): PlacementCoordinates | null {
    if (!this.canFitBilletInCell(billet, state)) {
      return null;
    }

    const position = this.findPositionForBillet(billet, state);
    if (!position) {
      return null;
    }

    const volumeMm3 = this.calcBilletVolumeMm3(billet);
    state.freeMassKg = Math.max(state.freeMassKg - Number(billet.massKg), 0);
    state.freeVolumeMm3 = Math.max(state.freeVolumeMm3 - volumeMm3, 0);
    state.placedCount += 1;
    return position;
  }

  private findPositionForBillet(
    billet: BilletEntity,
    state: CellPlacementState,
  ): PlacementCoordinates | null {
    const cell = state.cell;
    const length = billet.lengthMm;
    const width = billet.widthMm;
    const height = billet.heightMm;

    const fitsAtCurrentCursor =
      state.cursorX + length <= cell.lengthMm &&
      state.cursorY + width <= cell.widthMm &&
      state.cursorZ + height <= cell.heightMm;

    if (fitsAtCurrentCursor) {
      const position = {
        xMm: state.cursorX,
        yMm: state.cursorY,
        zMm: state.cursorZ,
      };
      state.cursorX += length;
      state.rowMaxWidth = Math.max(state.rowMaxWidth, width);
      state.layerMaxHeight = Math.max(state.layerMaxHeight, height);
      return position;
    }

    const canStartNewRow =
      state.cursorY + (state.rowMaxWidth || width) + width <= cell.widthMm;
    if (canStartNewRow && cell.widthMm > 0) {
      state.cursorX = 0;
      state.cursorY += state.rowMaxWidth || width;
      state.rowMaxWidth = 0;
      return this.findPositionForBillet(billet, state);
    }

    const canStartNewLayer =
      state.cursorZ + (state.layerMaxHeight || height) + height <=
      cell.heightMm;
    if (canStartNewLayer && cell.heightMm > 0) {
      state.cursorX = 0;
      state.cursorY = 0;
      state.cursorZ += state.layerMaxHeight || height;
      state.rowMaxWidth = 0;
      state.layerMaxHeight = 0;
      return this.findPositionForBillet(billet, state);
    }

    return null;
  }

  private calcBilletVolumeMm3(billet: BilletEntity): number {
    return billet.lengthMm * billet.widthMm * billet.heightMm;
  }

  private async adjustCellLoad(
    cell: WarehouseCellEntity | null | undefined,
    massDelta: number,
    volumeDelta: number,
  ) {
    if (!cell) return;
    // Гарантируем числовой тип для предотвращения конкатенации строк
    cell.currentLoadKg = Number(cell.currentLoadKg ?? 0) + Number(massDelta);
    cell.currentVolumeM3 = Number(cell.currentVolumeM3 ?? 0) + Number(volumeDelta);
    if (cell.currentLoadKg < 0) cell.currentLoadKg = 0;
    if (cell.currentVolumeM3 < 0) cell.currentVolumeM3 = 0;
    await this.cellRepo.save(cell);
  }

  private ensureCellCapacity(
    cell: WarehouseCellEntity,
    billet: BilletEntity,
    fromCell?: WarehouseCellEntity | null,
  ) {
    const available = Number(cell.maxLoadKg) - Number(cell.currentLoadKg ?? 0);
    const massNeeded = Number(billet.massKg);
    if (fromCell && fromCell.id === cell.id) {
      return;
    }
    if (massNeeded > available) {
      throw new BadRequestException(
        `Cell load exceeded. Available ${available} kg, required ${massNeeded} kg`,
      );
    }
    if (cell.status === WarehouseCellStatus.BLOCKED) {
      throw new BadRequestException('Cell is blocked');
    }
  }

  private calcBilletVolume(billet: BilletEntity): number {
    return (
      (billet.lengthMm / 1000) *
      (billet.widthMm / 1000) *
      (billet.heightMm / 1000)
    );
  }

  private async saveHistory(
    billet: BilletEntity,
    params: {
      fromZone?: WarehouseZoneEntity | null;
      toZone?: WarehouseZoneEntity | null;
      fromCell?: WarehouseCellEntity | null;
      toCell?: WarehouseCellEntity | null;
      userId?: string;
      comment?: string;
      toPositionX?: number | null;
      toPositionY?: number | null;
      toPositionZ?: number | null;
      action: PlacementHistoryAction;
      trip?: TripEntity | null;
    },
  ) {
    const user = params.userId ? await this.loadUser(params.userId) : null;
    const history = this.historyRepo.create({
      billet,
      fromZone: params.fromZone ?? null,
      toZone: params.toZone ?? null,
      fromCell: params.fromCell ?? null,
      toCell: params.toCell ?? null,
      user,
      comment: params.comment,
      action: params.action,
      trip: params.trip ?? null,
      toPositionXmm: params.toPositionX ?? null,
      toPositionYmm: params.toPositionY ?? null,
      toPositionZmm: params.toPositionZ ?? null,
    });
    await this.historyRepo.save(history);
  }

  private async loadUser(id: string): Promise<UserEntity | null> {
    if (!id) return null;
    const user = await this.userRepo.findOne({ where: { id } });
    return user ?? null;
  }

  /**
   * Remove cyclic links (cell.zone -> zone.cells) to avoid circular JSON when returning entities.
   */
  private stripCyclicLinks(warehouses: WarehouseEntity[]) {
    warehouses.forEach((warehouse) => {
      warehouse.zones?.forEach((zone) => {
        zone.cells?.forEach((cell) => {
          // zone is already present on the parent, omit it from each cell to prevent cycles
          (cell as Partial<WarehouseCellEntity>).zone = undefined;
        });
      });
    });
  }
}
