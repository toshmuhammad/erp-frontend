export interface ICourse {
  id: number;
  name: string;
  code: string | null;
  description: string | null;
  durationMonths: number;
  lessonsPerMonth: number;
  lessonDurationMinutes: number;
  price: string;
  isActive: boolean;
  groupsCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface ICoursePayload {
  name: string;
  code?: string | null;
  description?: string | null;
  durationMonths: number;
  lessonsPerMonth: number;
  lessonDurationMinutes: number;
  price: number;
  isActive: boolean;
}
