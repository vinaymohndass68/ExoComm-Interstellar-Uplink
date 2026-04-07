export interface AlienPersona {
  id: string;
  name: string;
  species: string;
  description: string;
  systemInstruction: string;
  primaryColor: string; // Tailwind color class mostly
  avatarUrl: string; // Placeholder string
  greeting: string;
}

export interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
  isStreaming?: boolean;
}

export enum ConnectionStatus {
  DISCONNECTED = 'DISCONNECTED',
  CONNECTING = 'CONNECTING',
  CONNECTED = 'CONNECTED',
  ERROR = 'ERROR',
}
