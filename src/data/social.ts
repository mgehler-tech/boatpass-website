/**
 * Social-Media-Kanäle von BoatPass. Überall gleicher Name: boatpass_de.
 * Genutzt in der Fußzeile und im Organization-Schema (sameAs), damit Google die Profile der Marke zuordnet.
 */
export interface SocialChannel {
  name: 'Instagram' | 'TikTok' | 'YouTube';
  /** Name im zentralen Icon-Set (src/icons.ts) */
  icon: 'instagram' | 'tiktok' | 'youtube';
  url: string;
}

export const SOCIAL_CHANNELS: SocialChannel[] = [
  { name: 'Instagram', icon: 'instagram', url: 'https://www.instagram.com/boatpass_de/' },
  { name: 'TikTok', icon: 'tiktok', url: 'https://www.tiktok.com/@boatpass_de' },
  { name: 'YouTube', icon: 'youtube', url: 'https://www.youtube.com/@boatpass_de' },
];
