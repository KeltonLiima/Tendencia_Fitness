import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';

export class ProductImageDto {
  @IsString()
  @MaxLength(1000)
  @Matches(/^(https?:\/\/|\/).+/i, { message: 'Informe uma URL de imagem válida.' })
  url: string;

  @IsOptional()
  @IsString()
  @MaxLength(300)
  publicId?: string;

  @IsOptional()
  @IsString()
  @MaxLength(160)
  alt?: string;

  @IsOptional()
  @IsBoolean()
  isMain?: boolean;
}

export class ProductVariantDto {
  @IsOptional()
  @IsString()
  id?: string;

  @IsString()
  @MinLength(1, { message: 'Informe o tamanho.' })
  @MaxLength(20)
  size: string;

  @IsString()
  @MinLength(1, { message: 'Informe a cor.' })
  @MaxLength(40)
  color: string;

  @IsInt()
  @Min(0)
  @Max(100000)
  stock: number;
}

export class ProductDto {
  @IsString()
  @MinLength(2, { message: 'O nome deve ter pelo menos 2 caracteres.' })
  @MaxLength(120)
  name: string;

  @IsOptional()
  @IsString()
  @MaxLength(90)
  @Matches(/^[a-z0-9-]*$/, { message: 'O slug deve conter apenas letras minúsculas, números e hífens.' })
  slug?: string;

  @IsString()
  @MinLength(10, { message: 'A descrição deve ter pelo menos 10 caracteres.' })
  @MaxLength(5000)
  description: string;

  @IsString()
  @MinLength(1, { message: 'Selecione uma categoria.' })
  categoryId: string;

  @IsNumber({ maxDecimalPlaces: 2, allowNaN: false, allowInfinity: false })
  @Min(0.01, { message: 'O preço deve ser maior que zero.' })
  @Max(999999.99)
  originalPrice: number;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2, allowNaN: false, allowInfinity: false })
  @Min(0.01)
  @Max(999999.99)
  promoPrice?: number | null;

  @IsOptional()
  @IsBoolean()
  active?: boolean;

  @IsOptional()
  @IsBoolean()
  featured?: boolean;

  @IsArray()
  @ArrayMinSize(1, { message: 'Adicione pelo menos uma imagem.' })
  @ArrayMaxSize(8)
  @ValidateNested({ each: true })
  @Type(() => ProductImageDto)
  images: ProductImageDto[];

  @IsArray()
  @ArrayMinSize(1, { message: 'Adicione pelo menos uma variação de tamanho e cor.' })
  @ArrayMaxSize(100)
  @ValidateNested({ each: true })
  @Type(() => ProductVariantDto)
  variants: ProductVariantDto[];
}
