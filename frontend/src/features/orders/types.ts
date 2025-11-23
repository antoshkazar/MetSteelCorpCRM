export type OrderStatus = 'NEW' | 'PLANNED' | 'IN_PROGRESS' | 'SHIPPED' | 'CANCELLED';
export type PaymentStatus = 'UNPAID' | 'PARTIALLY_PAID' | 'PAID';

export interface ClientOrder {
  id: string;
  clientName: string;
  clientCompany?: string | null;
  contactInfo?: string | null;
  requestedProducts?: string | null;
  desiredShipmentDate?: string | null;
  status: OrderStatus;
  paymentStatus?: PaymentStatus | null;
  createdAt?: string;
  billets?: Array<{
    id: string;
    barcode?: string | null;
    status: string;
    massKg: number;
  }>;
  trips?: Array<{
    id: string;
    status: string;
    origin: string;
    destination: string;
  }>;
}

export interface CreateOrderPayload {
  clientName: string;
  clientCompany?: string;
  contactInfo?: string;
  requestedProducts?: string;
  desiredShipmentDate?: string | null;
  status?: OrderStatus;
  paymentStatus?: PaymentStatus;
}

export type UpdateOrderPayload = Partial<CreateOrderPayload>;

export interface OrderFulfillment {
  status: 'UNASSIGNED' | 'PARTIAL' | 'READY_FOR_SHIPMENT' | 'FULFILLED';
  totalBillets: number;
  shippedBillets: number;
  pendingBillets: number;
  completionRatio: number;
}

export interface OrderDetailsResponse {
  order: ClientOrder;
  billets: ClientOrder['billets'];
  trips: ClientOrder['trips'];
  fulfillment: OrderFulfillment;
}

export interface OrderSelectionState {
  selectedOrderId?: string;
}
