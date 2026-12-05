import { IsBoolean, IsEmail, IsEnum, IsOptional, IsString, Matches, MaxLength, MinLength } from 'class-validator';
import { Role } from '@prisma/client';

export class AdminUpdateUserDto {
  @IsString() @MinLength(2) @MaxLength(120) name: string;
  @IsEmail() @MaxLength(160) email: string;
  @IsString() @Matches(/^[0-9+\-()\s]{10,20}$/) phone: string;
  @IsEnum(Role) role: Role;
  @IsBoolean() active: boolean;
  @IsOptional() @IsString() @MinLength(8) @MaxLength(72)
  @Matches(/^(?=.*[A-Za-z])(?=.*\d).+$/, { message: 'A senha deve conter letras e números.' })
  password?: string;
}
