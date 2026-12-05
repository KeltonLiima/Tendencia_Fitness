import { BadRequestException, Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { StoreSettingsDto } from './dto/store-settings.dto';
import { DEFAULT_SETTINGS, StoreSettings } from './settings.defaults';

const SETTINGS_KEY = 'store';

@Injectable()
export class SettingsService {
  constructor(private readonly prisma: PrismaService) {}

  async getSettings(): Promise<StoreSettings> {
    const row = await this.prisma.setting.findUnique({ where: { key: SETTINGS_KEY } });
    if (!row) {
      return DEFAULT_SETTINGS;
    }
    const stored = row.value as Partial<StoreSettings>;
    return {
      ...DEFAULT_SETTINGS,
      ...stored,
      heroSlides: Array.isArray(stored.heroSlides) ? stored.heroSlides : DEFAULT_SETTINGS.heroSlides,
      promoBanners: Array.isArray(stored.promoBanners)
        ? stored.promoBanners
        : DEFAULT_SETTINGS.promoBanners,
    };
  }

  async update(dto: StoreSettingsDto): Promise<StoreSettings> {
    const whatsapp = this.normalizeWhatsApp(dto.whatsapp ?? '');

    const settings: StoreSettings = {
      storeName: dto.storeName.trim(),
      tagline: dto.tagline?.trim() ?? '',
      whatsapp,
      email: dto.email?.trim() ?? '',
      instagram: dto.instagram?.trim().replace(/^@/, '') ?? '',
      address: dto.address?.trim() ?? '',
      logoUrl: dto.logoUrl?.trim() ?? '',
      heroSlides: dto.heroSlides.map((slide) => ({
        imageUrl: slide.imageUrl.trim(),
        title: slide.title.trim(),
        subtitle: slide.subtitle.trim(),
        ctaLabel: slide.ctaLabel.trim(),
        ctaHref: slide.ctaHref.trim(),
      })),
      promoBanners: dto.promoBanners.map((banner) => ({
        imageUrl: banner.imageUrl.trim(),
        title: banner.title.trim(),
        subtitle: banner.subtitle.trim(),
        ctaLabel: banner.ctaLabel.trim(),
        ctaHref: banner.ctaHref.trim(),
        active: banner.active ?? true,
      })),
    };

    await this.prisma.setting.upsert({
      where: { key: SETTINGS_KEY },
      create: { key: SETTINGS_KEY, value: settings as unknown as Prisma.InputJsonValue },
      update: { value: settings as unknown as Prisma.InputJsonValue },
    });

    return settings;
  }

  async getWhatsApp(): Promise<string> {
    const settings = await this.getSettings();
    return settings.whatsapp;
  }

  normalizeWhatsApp(value: string): string {
    const digits = value.replace(/\D/g, '');
    if (digits && (digits.length < 10 || digits.length > 15)) {
      throw new BadRequestException('Informe o WhatsApp com DDI e DDD (10 a 15 dígitos).');
    }
    return digits;
  }
}
