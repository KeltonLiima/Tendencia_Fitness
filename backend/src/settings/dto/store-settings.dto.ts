import { Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsEmail,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
  ValidateNested,
} from 'class-validator';

const emptyToUndefined = ({ value }: { value: unknown }) => (value === '' ? undefined : value);

export class BannerDto {
  @IsString()
  @MinLength(1)
  @MaxLength(1000)
  @Matches(/^(https?:\/\/|\/).+/i, { message: 'Informe uma URL de imagem válida.' })
  imageUrl: string;

  @IsString()
  @MaxLength(100)
  title: string;

  @IsString()
  @MaxLength(220)
  subtitle: string;

  @IsString()
  @MaxLength(40)
  ctaLabel: string;

  @IsString()
  @MaxLength(300)
  ctaHref: string;

  @IsOptional()
  @IsBoolean()
  active?: boolean;
}

export class StoreSettingsDto {
  @IsString()
  @MinLength(2, { message: 'Informe o nome da loja.' })
  @MaxLength(80)
  storeName: string;

  @IsOptional()
  @Transform(emptyToUndefined)
  @IsString()
  @MaxLength(200)
  tagline?: string;

  @IsOptional()
  @Transform(emptyToUndefined)
  @IsString()
  @MaxLength(25)
  @Matches(/^[0-9+\-()\s]+$/, { message: 'O WhatsApp deve conter apenas números e símbolos de telefone.' })
  whatsapp?: string;

  @IsOptional()
  @Transform(emptyToUndefined)
  @IsEmail({}, { message: 'Informe um e-mail de contato válido.' })
  @MaxLength(160)
  email?: string;

  @IsOptional()
  @Transform(emptyToUndefined)
  @IsString()
  @MaxLength(100)
  instagram?: string;

  @IsOptional()
  @Transform(emptyToUndefined)
  @IsString()
  @MaxLength(240)
  address?: string;

  @IsOptional()
  @Transform(emptyToUndefined)
  @IsString()
  @MaxLength(1000)
  @Matches(/^(https?:\/\/|\/).+/i, { message: 'Informe uma URL de logotipo válida.' })
  logoUrl?: string;

  @IsArray()
  @ArrayMaxSize(5)
  @ValidateNested({ each: true })
  @Type(() => BannerDto)
  heroSlides: BannerDto[];

  @IsArray()
  @ArrayMaxSize(3)
  @ValidateNested({ each: true })
  @Type(() => BannerDto)
  promoBanners: BannerDto[];
}
