import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsInt,
  IsIn,
  IsString,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';

export class OrderItemDto {
  @IsString()
  variantId: string;

  @IsInt()
  @Min(1)
  @Max(99)
  quantity: number;
}

export class CreateOrderDto {
  @IsArray()
  @ArrayMinSize(1, { message: 'Adicione pelo menos um item ao pedido.' })
  @ArrayMaxSize(50)
  @ValidateNested({ each: true })
  @Type(() => OrderItemDto)
  items: OrderItemDto[];

  @IsIn(['CASH', 'PIX', 'CREDIT_CARD'])
  paymentMethod: 'CASH' | 'PIX' | 'CREDIT_CARD';

  @IsIn(['UBER_MOTO', 'STORE_PICKUP'])
  fulfillmentMethod: 'UBER_MOTO' | 'STORE_PICKUP';

  @IsString()
  destinationAddress: string;
}
