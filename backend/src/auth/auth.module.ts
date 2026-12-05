import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtModule, JwtModuleOptions } from '@nestjs/jwt';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { MailService } from './mail.service';
import { AdminUsersController } from './admin-users.controller';
import { AdminUsersService } from './admin-users.service';

@Module({
  imports: [
    JwtModule.registerAsync({
      global: true,
      inject: [ConfigService],
      useFactory: (config: ConfigService): JwtModuleOptions => {
        const secret = config.get<string>('JWT_SECRET');
        if (!secret || secret.length < 16) {
          throw new Error(
            'JWT_SECRET ausente ou muito curto. Defina uma chave com pelo menos 16 caracteres no .env.',
          );
        }
        return {
          secret,
          signOptions: {
            expiresIn: (config.get<string>('JWT_EXPIRES_IN') ?? '7d') as JwtModuleOptions['signOptions'] extends
              | { expiresIn?: infer T }
              | undefined
              ? T
              : never,
          },
        };
      },
    }),
  ],
  controllers: [AuthController, AdminUsersController],
  providers: [AuthService, MailService, AdminUsersService],
  exports: [AuthService],
})
export class AuthModule {}
