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

export interface EventInput {
  name: string;
  location: string;
  event_at: string;
  website_link?: string | null;
  spotify_link?: string | null;
}

export type EventFormValues = {
  name: string;
  location: string;
  event_at: string;
  website_link: string;
  spotify_link: string;
};

export type EventFormErrors = Partial<Record<keyof EventFormValues, string>>;
