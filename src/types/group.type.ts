export type GroupDaysPattern = "ODD" | "EVEN" | "DAILY" | "WEEKEND";
export type GroupStatus =
  | "PLANNING"
  | "ACTIVE"
  | "PAUSED"
  | "COMPLETED"
  | "CANCELLED";

export interface IGroupTeacher {
  id: number;
  fullName: string;
  username: string;
  role: string;
  position: string;
}

export interface IGroup {
  id: number;
  name: string;
  courseId: number;
  branchId: number;
  teacherId: number | null;
  room: string | null;
  daysPattern: GroupDaysPattern;
  startTime: string;
  endTime: string;
  startDate: string;
  endDate: string | null;
  maxStudents: number;
  status: GroupStatus;
  course: {
    id: number;
    name: string;
    code: string | null;
    price: string;
    durationMonths: number;
  } | null;
  branch: {
    id: number;
    name: string;
    address: string;
  } | null;
  teacher: IGroupTeacher | null;
  createdAt: string;
  updatedAt: string;
}

export interface IGroupPayload {
  name: string;
  courseId: number;
  branchId: number;
  teacherId?: number | null;
  room?: string | null;
  daysPattern: GroupDaysPattern;
  startTime: string;
  endTime: string;
  startDate: string;
  endDate?: string | null;
  maxStudents: number;
  status: GroupStatus;
}
