import type { StoreSettings, StoreSettingsInput } from '@/domain/entities/storeSettings';

export interface SettingsRepository {
  get(): Promise<StoreSettings>;
  update(input: StoreSettingsInput): Promise<StoreSettings>;
}
