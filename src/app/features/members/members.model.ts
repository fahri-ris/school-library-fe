export interface Member {
  id: number;
  name: string;
  studentNumber: string;
  gender: string;
  className: string;
  email: string;
  phoneNumber: string;
  address: string;
  joinDate: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface MemberRequest {
  name: string;
  studentNumber: string;
  gender: string;
  className: string;
  email?: string;
  phoneNumber?: string;
  address?: string;
  joinDate: string;
}

export const MEMBER_STATUSES = ['ACTIVE', 'INACTIVE'];
export const GENDERS = ['MALE', 'FEMALE'];
