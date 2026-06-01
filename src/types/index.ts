export type UserRole = 'ADMIN' | 'STUDENT';

export interface User {
  id: string;
  matricNumber: string;
  name: string;
  role: UserRole;
  department?: string;
  password?: string;
}

export type ElectionStatus = 'UPCOMING' | 'ONGOING' | 'ENDED' | 'PUBLISHED';
export type ElectionCategory = 'SUG' | 'DEPARTMENTAL';

export interface Election {
  id: string;
  title: string;
  description: string;
  category: ElectionCategory;
  startDate: string;
  endDate: string;
  status: ElectionStatus;
  createdAt: string;
}

export interface Candidate {
  id: string;
  electionId: string;
  name: string;
  position: string;
  manifesto: string;
  photoUrl: string;
}

export interface Vote {
  id: string;
  voterId: string;
  electionId: string;
  candidateId: string;
  position: string;
  timestamp: string;
}

export interface AuditLog {
  id: string;
  userId: string;
  action: string;
  details: string;
  timestamp: string;
}