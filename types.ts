export type ChatMode = 'search' | 'maps';

export interface Source {
  uri: string;
  title: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  content: string;
  sources?: Source[];
}

export interface UserLocation {
  lat: number;
  lng: number;
}

// Type definitions for Google Maps API
declare global {
  interface Window {
    google: any;
  }
}
