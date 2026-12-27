export interface StoreSettings {
  id: number;
  storeName: string;
  tagline: string;
  whatsappNumber: string;
  phoneNumber: string | null;
  address: string | null;
  workingHours: string | null;
  facebookUrl: string | null;
  instagramUrl: string | null;
  tiktokUrl: string | null;
  mapUrl: string | null;
}

export type StoreSettingsInput = Omit<StoreSettings, 'id'>;
