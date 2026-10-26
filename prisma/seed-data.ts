import { Direction, Role, VesselStatus } from '@prisma/client';

import { parseDateOnly } from '../src/lib/date';

export const DEV_PASSWORDS = {
  owner: 'owner123',
  sopir: 'sopir123',
  abk: 'abk123',
} as const;

export const MASTER_IDS = {
  users: {
    owner1: 'user-owner-1',
    owner2: 'user-owner-2',
    sopir1: 'user-sopir-1',
    sopir2: 'user-sopir-2',
    abk1: 'user-abk-1',
    abk2: 'user-abk-2',
    abk3: 'user-abk-3',
    abk4: 'user-abk-4',
  },
  vessels: {
    v1: 'vessel-1',
    v2: 'vessel-2',
    v3: 'vessel-3',
    v4: 'vessel-4',
  },
  routes: {
    outbound: 'route-makarti-palembang',
    inbound: 'route-palembang-makarti',
  },
  schedules: {
    voyage1Outbound: 'schedule-v1-berangkat',
    voyage1Inbound: 'schedule-v1-pulang',
    voyage2Outbound: 'schedule-v2-berangkat',
    voyage2Inbound: 'schedule-v2-pulang',
  },
} as const;

export const MASTER_USERS = [
  {
    id: MASTER_IDS.users.owner1,
    name: 'Pemilik Satu',
    username: 'owner1',
    role: Role.owner,
    phone: '081200000001',
    password: DEV_PASSWORDS.owner,
  },
  {
    id: MASTER_IDS.users.owner2,
    name: 'Pemilik Dua',
    username: 'owner2',
    role: Role.owner,
    phone: '081200000002',
    password: DEV_PASSWORDS.owner,
  },
  {
    id: MASTER_IDS.users.sopir1,
    name: 'Sopir Satu',
    username: 'sopir1',
    role: Role.sopir,
    phone: '081200000003',
    password: DEV_PASSWORDS.sopir,
  },
  {
    id: MASTER_IDS.users.sopir2,
    name: 'Sopir Dua',
    username: 'sopir2',
    role: Role.sopir,
    phone: '081200000004',
    password: DEV_PASSWORDS.sopir,
  },
  {
    id: MASTER_IDS.users.abk1,
    name: 'ABK Satu',
    username: 'abk1',
    role: Role.abk,
    phone: '081200000005',
    password: DEV_PASSWORDS.abk,
  },
  {
    id: MASTER_IDS.users.abk2,
    name: 'ABK Dua',
    username: 'abk2',
    role: Role.abk,
    phone: '081200000006',
    password: DEV_PASSWORDS.abk,
  },
  {
    id: MASTER_IDS.users.abk3,
    name: 'ABK Tiga',
    username: 'abk3',
    role: Role.abk,
    phone: '081200000007',
    password: DEV_PASSWORDS.abk,
  },
  {
    id: MASTER_IDS.users.abk4,
    name: 'ABK Empat',
    username: 'abk4',
    role: Role.abk,
    phone: '081200000008',
    password: DEV_PASSWORDS.abk,
  },
] as const;

export const MASTER_VESSELS = [
  {
    id: MASTER_IDS.vessels.v1,
    name: 'Speedboat Makarti 01',
    capacity: 32,
    status: VesselStatus.aktif,
    documentExpiryDate: parseDateOnly('2027-06-30'),
  },
  {
    id: MASTER_IDS.vessels.v2,
    name: 'Speedboat Makarti 02',
    capacity: 32,
    status: VesselStatus.aktif,
    documentExpiryDate: parseDateOnly('2027-12-31'),
  },
  {
    id: MASTER_IDS.vessels.v3,
    name: 'Speedboat Makarti 03',
    capacity: 32,
    status: VesselStatus.aktif,
    documentExpiryDate: parseDateOnly('2028-06-30'),
  },
  {
    id: MASTER_IDS.vessels.v4,
    name: 'Speedboat Makarti 04',
    capacity: 32,
    status: VesselStatus.perawatan,
    documentExpiryDate: parseDateOnly('2028-12-31'),
  },
] as const;

export const MASTER_ROUTES = [
  {
    id: MASTER_IDS.routes.outbound,
    origin: 'Makarti Jaya',
    destination: 'Palembang',
    fare: 100_000,
  },
  {
    id: MASTER_IDS.routes.inbound,
    origin: 'Palembang',
    destination: 'Makarti Jaya',
    fare: 100_000,
  },
] as const;

export const MASTER_SCHEDULES = [
  {
    id: MASTER_IDS.schedules.voyage1Outbound,
    routeId: MASTER_IDS.routes.outbound,
    departureTime: '06:00',
    voyageNumber: 1,
    direction: Direction.berangkat,
  },
  {
    id: MASTER_IDS.schedules.voyage1Inbound,
    routeId: MASTER_IDS.routes.inbound,
    departureTime: '12:00',
    voyageNumber: 1,
    direction: Direction.pulang,
  },
  {
    id: MASTER_IDS.schedules.voyage2Outbound,
    routeId: MASTER_IDS.routes.outbound,
    departureTime: '08:00',
    voyageNumber: 2,
    direction: Direction.berangkat,
  },
  {
    id: MASTER_IDS.schedules.voyage2Inbound,
    routeId: MASTER_IDS.routes.inbound,
    departureTime: '15:00',
    voyageNumber: 2,
    direction: Direction.pulang,
  },
] as const;
