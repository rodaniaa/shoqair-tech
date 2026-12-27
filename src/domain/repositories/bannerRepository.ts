import type { Banner, BannerInput } from '@/domain/entities/banner';

export interface BannerRepository {
  listAll(includeInactive?: boolean): Promise<Banner[]>;
  create(input: BannerInput): Promise<Banner>;
  update(id: string, input: Partial<BannerInput>): Promise<Banner>;
  remove(id: string): Promise<void>;
}
