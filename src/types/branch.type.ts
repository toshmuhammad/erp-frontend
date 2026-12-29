export interface IBranch {
  id: number;
  name: string;
  address: string;
  phone: string | null;
  latitude: string | null;
  longitude: string | null;
  isActive: boolean;
  groupsCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface IBranchPayload {
  name: string;
  address: string;
  phone?: string | null;
  latitude?: string | null;
  longitude?: string | null;
  isActive: boolean;
}
