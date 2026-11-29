/**
 * Social-Media-Kanäle von BoatPass. Überall gleicher Name: boatpass_de.
 * Genutzt in der Fußzeile und im Organization-Schema (sameAs), damit Google die Profile der Marke zuordnet.
 */
export interface SocialChannel {
  name: 'Instagram' | 'TikTok' | 'YouTube';
  url: string;
}

export const SOCIAL_CHANNELS: SocialChannel[] = [
  { name: 'Instagram', url: 'https://www.instagram.com/boatpass_de/' },
  { name: 'TikTok', url: 'https://www.tiktok.com/@boatpass_de' },
  { name: 'YouTube', url: 'https://www.youtube.com/@boatpass_de' },
];
