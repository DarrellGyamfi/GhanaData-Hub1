export enum NetworkType {
  MTN = 'MTN',
  TELECEL = 'Telecel',
  AIRTELTIGO = 'AirtelTigo',
}

export interface Bundle {
  id: string;
  network: NetworkType;
  name: string;
  dataAmount: string; // e.g., "5GB"
  price: number; // in GHS
  validity: string; // e.g., "No Expiry"
  category: 'Special' | 'Standard' | 'Midnight' | 'Big Time' | 'Student Deals' | 'Night Owl';
  popular?: boolean;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
}

export interface PurchaseRequest {
  bundleId: string;
  phoneNumber: string;
}

export enum PurchaseStatus {
  IDLE = 'IDLE',
  PROCESSING = 'PROCESSING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR',
}

export interface User {
  name: string;
  email: string;
}

export interface Transaction {
  id: string;
  bundleName: string;
  network: string;
  price: number;
  date: string; // ISO string
  status: 'Success' | 'Failed';
}