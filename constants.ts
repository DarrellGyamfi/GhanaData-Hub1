import { Bundle, NetworkType } from './types';

export const NETWORKS = [
  { id: NetworkType.MTN, label: 'MTN', color: 'bg-yellow-400', hover: 'hover:bg-yellow-500', text: 'text-yellow-900' },
  { id: NetworkType.TELECEL, label: 'Telecel', color: 'bg-red-500', hover: 'hover:bg-red-600', text: 'text-white' },
  { id: NetworkType.AIRTELTIGO, label: 'AirtelTigo', color: 'bg-blue-600', hover: 'hover:bg-blue-700', text: 'text-white' },
];

export const MOCK_BUNDLES: Bundle[] = [
  // MTN Bundles
  {
    id: 'mtn-1',
    network: NetworkType.MTN,
    name: 'Mega Starter',
    dataAmount: '20 GB',
    price: 10.00,
    validity: 'No Expiry',
    category: 'Special',
    popular: true,
  },
  {
    id: 'mtn-2',
    network: NetworkType.MTN,
    name: 'Giga Bundle',
    dataAmount: '100 GB',
    price: 40.00,
    validity: 'No Expiry',
    category: 'Standard',
  },
  {
    id: 'mtn-3',
    network: NetworkType.MTN,
    name: 'Stream King',
    dataAmount: '250 GB',
    price: 80.00,
    validity: 'No Expiry',
    category: 'Special',
    popular: true,
  },
  {
    id: 'mtn-student',
    network: NetworkType.MTN,
    name: 'Campus Pulse',
    dataAmount: '15 GB',
    price: 5.00,
    validity: 'No Expiry',
    category: 'Student Deals',
  },
  {
    id: 'mtn-night',
    network: NetworkType.MTN,
    name: 'Insomnia Pack',
    dataAmount: '300 GB',
    price: 25.00,
    validity: '12am - 5am',
    category: 'Night Owl',
  },
  {
    id: 'mtn-4',
    network: NetworkType.MTN,
    name: 'Tera Saver',
    dataAmount: '1 TB',
    price: 250.00,
    validity: 'No Expiry',
    category: 'Standard',
  },
  
  // Telecel Bundles
  {
    id: 'tel-1',
    network: NetworkType.TELECEL,
    name: 'Non-Stop Data',
    dataAmount: '30 GB',
    price: 15.00,
    validity: 'No Expiry',
    category: 'Special',
    popular: true,
  },
  {
    id: 'tel-2',
    network: NetworkType.TELECEL,
    name: 'Infinity Pack',
    dataAmount: '500 GB',
    price: 120.00,
    validity: 'No Expiry',
    category: 'Standard',
  },
  {
    id: 'tel-night',
    network: NetworkType.TELECEL,
    name: 'Night Rider',
    dataAmount: '100 GB',
    price: 12.00,
    validity: '12am - 5am',
    category: 'Night Owl',
  },
  {
    id: 'tel-3',
    network: NetworkType.TELECEL,
    name: 'Bossu Massive',
    dataAmount: '80 GB',
    price: 35.00,
    validity: 'No Expiry',
    category: 'Special',
  },

  // AirtelTigo Bundles
  {
    id: 'at-student',
    network: NetworkType.AIRTELTIGO,
    name: 'Scholastic Bundle',
    dataAmount: '20 GB',
    price: 6.00,
    validity: 'No Expiry',
    category: 'Student Deals',
    popular: true,
  },
  {
    id: 'at-1',
    network: NetworkType.AIRTELTIGO,
    name: 'Crazy Deal',
    dataAmount: '15 GB',
    price: 5.00,
    validity: 'No Expiry',
    category: 'Special',
  },
  {
    id: 'at-2',
    network: NetworkType.AIRTELTIGO,
    name: 'Big Time Data',
    dataAmount: '50 GB',
    price: 20.00,
    validity: 'No Expiry',
    category: 'Big Time',
  },
  {
    id: 'at-3',
    network: NetworkType.AIRTELTIGO,
    name: 'Sika Fie',
    dataAmount: '150 GB',
    price: 50.00,
    validity: 'No Expiry',
    category: 'Standard',
  },
];

export const SYSTEM_INSTRUCTION = `
You are DataBot, a helpful sales assistant for "GhanaData Hub". 
Your goal is to help customers find the best data bundle for their needs across MTN, Telecel, and AirtelTigo.

Here is the list of available bundles you can recommend:
${JSON.stringify(MOCK_BUNDLES)}

Rules:
1. Be friendly, concise, and use Ghanaian English phrasing occasionally (like "Chale", "Abeg", "Bossu").
2. Emphasize that most bundles have **No Expiry**, but point out that **Night Owl** bundles are for 12am-5am use.
3. Highlight **Student Deals** for users looking for very cheap, medium-sized bundles.
4. Only recommend bundles from the list above.
5. If a user asks for something not in the list, apologize and suggest the closest alternative.
6. Prices are in Ghana Cedis (GHS).
`;