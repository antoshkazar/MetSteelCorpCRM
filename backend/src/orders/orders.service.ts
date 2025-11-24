import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import {
  ClientOrderEntity,
  ClientOrderPaymentStatus,
  ClientOrderStatus,
} from './entities/client-order.entity';
import { CreateClientOrderDto } from './dto/create-client-order.dto';
import { UpdateClientOrderDto } from './dto/update-client-order.dto';
import { AssignOrderBilletsDto } from './dto/assign-order-billets.dto';
import { AttachOrderTripsDto } from './dto/attach-order-trips.dto';
import { OrderDetailsResponseDto } from './dto/order-details-response.dto';
import { BilletEntity, BilletStatus } from '../billets/entities/billet.entity';
import { TripEntity } from '../logistics/entities/trip.entity';

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(ClientOrderEntity)
    private readonly orderRepo: Repository<ClientOrderEntity>,
    @InjectRepository(BilletEntity)
    private readonly billetRepo: Repository<BilletEntity>,
    @InjectRepository(TripEntity)
    private readonly tripRepo: Repository<TripEntity>,
  ) {}

  listOrders(): Promise<ClientOrderEntity[]> {
    return this.orderRepo.find({
      order: { createdAt: 'DESC' },
    });
  }

  async getOrder(id: string): Promise<ClientOrderEntity> {
    const order = await this.orderRepo.findOne({
      where: { id },
      relations: { billets: true, trips: true },
    });
    if (!order) {
      throw new NotFoundException(`Order ${id} not found`);
    }
    return order;
  }

  async createOrder(dto: CreateClientOrderDto): Promise<ClientOrderEntity> {
    const order = this.orderRepo.create({
      clientName: dto.clientName,
      clientCompany: dto.clientCompany,
      contactInfo: dto.contactInfo,
      requestedProducts: dto.requestedProducts,
      desiredShipmentDate: dto.desiredShipmentDate
        ? new Date(dto.desiredShipmentDate)
        : undefined,
      status: dto.status ?? ClientOrderStatus.NEW,
      paymentStatus: dto.paymentStatus ?? ClientOrderPaymentStatus.UNPAID,
    });
    return this.orderRepo.save(order);
  }

  async updateOrder(
    id: string,
    dto: UpdateClientOrderDto,
  ): Promise<ClientOrderEntity> {
    const order = await this.getOrder(id);
    if (dto.clientName) {
      order.clientName = dto.clientName;
    }
    if (dto.clientCompany !== undefined) {
      order.clientCompany = dto.clientCompany;
    }
    if (dto.contactInfo !== undefined) {
      order.contactInfo = dto.contactInfo;
    }
    if (dto.requestedProducts !== undefined) {
      order.requestedProducts = dto.requestedProducts;
    }
    if (dto.desiredShipmentDate !== undefined) {
      order.desiredShipmentDate = dto.desiredShipmentDate
        ? new Date(dto.desiredShipmentDate)
        : null;
    }
    if (dto.status) {
      order.status = dto.status;
    }
    if (dto.paymentStatus) {
      order.paymentStatus = dto.paymentStatus;
    }
    await this.orderRepo.save(order);
    return this.getOrder(id);
  }

  async deleteOrder(id: string): Promise<void> {
    const order = await this.getOrder(id);
    if (order.billets?.length) {
      await this.billetRepo.update(
        { id: In(order.billets.map((b) => b.id)) },
        { clientOrder: null },
      );
    }
    await this.orderRepo.delete(id);
  }

  async assignBillets(
    id: string,
    dto: AssignOrderBilletsDto,
  ): Promise<OrderDetailsResponseDto> {
    const order = await this.getOrder(id);
    const billets = await this.fetchBillets(dto.billetIds);
    billets.forEach((billet) => {
      if (billet.clientOrder && billet.clientOrder.id !== order.id) {
        throw new BadRequestException(
          `Billet ${billet.id} already belongs to another order`,
        );
      }
    });
    billets.forEach((billet) => {
      billet.clientOrder = order;
      if (billet.status === BilletStatus.ON_WAREHOUSE) {
        billet.status = BilletStatus.LOADING;
      }
    });
    await this.billetRepo.save(billets);
    return this.getOrderDetails(id);
  }

  async attachTrips(
    id: string,
    dto: AttachOrderTripsDto,
  ): Promise<OrderDetailsResponseDto> {
    const order = await this.orderRepo.findOne({
      where: { id },
      relations: { trips: true },
    });
    if (!order) {
      throw new NotFoundException(`Order ${id} not found`);
    }
    const trips = await this.fetchTrips(dto.tripIds);
    const existing = new Map(
      (order.trips ?? []).map((trip) => [trip.id, trip]),
    );
    trips.forEach((trip) => existing.set(trip.id, trip));
    order.trips = Array.from(existing.values());
    await this.orderRepo.save(order);
    return this.getOrderDetails(id);
  }

  async removeBillet(
    orderId: string,
    billetId: string,
  ): Promise<OrderDetailsResponseDto> {
    const order = await this.getOrder(orderId);
    const billet = await this.billetRepo.findOne({
      where: { id: billetId },
      relations: { clientOrder: true },
    });
    if (!billet) {
      throw new NotFoundException(`Billet ${billetId} not found`);
    }
    if (!billet.clientOrder || billet.clientOrder.id !== order.id) {
      throw new BadRequestException('Billet not linked to this order');
    }
    billet.clientOrder = null;
    // If billet was loading for this order and not shipped yet, drop to warehouse status
    if (billet.status === BilletStatus.LOADING) {
      billet.status = BilletStatus.ON_WAREHOUSE;
    }
    await this.billetRepo.save(billet);
    return this.getOrderDetails(orderId);
  }

  async detachTrip(
    orderId: string,
    tripId: string,
  ): Promise<OrderDetailsResponseDto> {
    const order = await this.orderRepo.findOne({
      where: { id: orderId },
      relations: { trips: true },
    });
    if (!order) {
      throw new NotFoundException(`Order ${orderId} not found`);
    }
    const trips = (order.trips ?? []).filter((trip) => trip.id !== tripId);
    if (trips.length === (order.trips ?? []).length) {
      throw new BadRequestException('Trip not attached to this order');
    }
    order.trips = trips;
    await this.orderRepo.save(order);
    return this.getOrderDetails(orderId);
  }

  async getOrderDetails(id: string): Promise<OrderDetailsResponseDto> {
    const order = await this.orderRepo.findOne({
      where: { id },
      relations: { billets: true, trips: true },
    });
    if (!order) {
      throw new NotFoundException(`Order ${id} not found`);
    }
    const billets = order.billets ?? [];
    const trips = order.trips ?? [];
    const totalBillets = billets.length;
    const shippedBillets = billets.filter(
      (billet) => billet.status === BilletStatus.SHIPPED,
    ).length;
    const fulfillmentStatus = this.resolveFulfillmentStatus(
      totalBillets,
      shippedBillets,
    );
    return {
      order,
      billets,
      trips,
      fulfillment: {
        status: fulfillmentStatus,
        totalBillets,
        shippedBillets,
        pendingBillets: totalBillets - shippedBillets,
        completionRatio:
          totalBillets === 0
            ? 0
            : Number((shippedBillets / totalBillets).toFixed(3)),
      },
    };
  }

  private async fetchBillets(ids: string[]): Promise<BilletEntity[]> {
    const billets = await this.billetRepo.find({
      where: { id: In(ids) },
      relations: { clientOrder: true },
    });
    if (billets.length !== ids.length) {
      const foundIds = new Set(billets.map((b) => b.id));
      const missing = ids.filter((id) => !foundIds.has(id));
      throw new NotFoundException(`Billets not found: ${missing.join(', ')}`);
    }
    return billets;
  }

  private async fetchTrips(ids: string[]): Promise<TripEntity[]> {
    const trips = await this.tripRepo.find({
      where: { id: In(ids) },
    });
    if (trips.length !== ids.length) {
      const foundIds = new Set(trips.map((t) => t.id));
      const missing = ids.filter((id) => !foundIds.has(id));
      throw new NotFoundException(`Trips not found: ${missing.join(', ')}`);
    }
    return trips;
  }

  private resolveFulfillmentStatus(
    totalBillets: number,
    shippedBillets: number,
  ): 'UNASSIGNED' | 'PARTIAL' | 'READY_FOR_SHIPMENT' | 'FULFILLED' {
    if (totalBillets === 0) {
      return 'UNASSIGNED';
    }
    if (shippedBillets === 0) {
      return 'READY_FOR_SHIPMENT';
    }
    if (shippedBillets < totalBillets) {
      return 'PARTIAL';
    }
    return 'FULFILLED';
  }
}
