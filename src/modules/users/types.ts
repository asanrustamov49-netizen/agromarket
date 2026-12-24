import type { AddressInput } from "./schemas";

export type Region = { code: string; name: string; isCity: boolean };

export type Address = AddressInput & {
  id: string;
  regionName: string;
  isDefault: boolean;
};
