export interface Event {
  id: number;
  name: string;
  location: string;
  event_at: string;
  website_link: string | null;
  spotify_link: string | null;
  created_at: string;
  updated_at: string;
}
