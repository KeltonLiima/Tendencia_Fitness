import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';

export class CategoryDto {
  @IsString()
  @MinLength(2, { message: 'O nome deve ter pelo menos 2 caracteres.' })
  @MaxLength(80)
  name: string;

  @IsOptional()
  @IsString()
  @MaxLength(90)
  @Matches(/^[a-z0-9-]*$/, { message: 'O slug deve conter apenas letras minúsculas, números e hífens.' })
  slug?: string;

  @IsOptional()
  @IsString()
  @MaxLength(600)
  description?: string;

  @IsOptional()
  @Transform(({ value }) => (value === '' ? undefined : value))
  @IsString()
  @MaxLength(1000)
  @Matches(/^(https?:\/\/|\/).+/i, { message: 'Informe uma URL de imagem válida.' })
  imageUrl?: string;

  @IsOptional()
  @IsBoolean()
  active?: boolean;
}
