
export type Tab = 'try-on' | 'inventory' | 'style-finder' | 'inspiration';

export interface InventoryItem {
  name: string;
  image: string; // Base64 encoded image or URL
}

export interface ChatMessage {
  role: 'user' | 'model';
  content: string;
}

export interface GroundingSource {
    web?: {
        uri: string;
        title: string;
    }
}
