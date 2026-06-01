import { User, Election, Candidate, Vote, AuditLog } from '../types';

const STORAGE_KEYS = {
  USERS: 'voting_system_users',
  ELECTIONS: 'voting_system_elections',
  CANDIDATES: 'voting_system_candidates',
  VOTES: 'voting_system_votes',
  AUDIT_LOGS: 'voting_system_audit_logs',
};

export const storage = {
  getUsers: (): User[] => JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '[]'),
  setUsers: (users: User[]) => localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users)),
  
  getElections: (): Election[] => JSON.parse(localStorage.getItem(STORAGE_KEYS.ELECTIONS) || '[]'),
  setElections: (elections: Election[]) => localStorage.setItem(STORAGE_KEYS.ELECTIONS, JSON.stringify(elections)),
  
  getCandidates: (): Candidate[] => JSON.parse(localStorage.getItem(STORAGE_KEYS.CANDIDATES) || '[]'),
  setCandidates: (candidates: Candidate[]) => localStorage.setItem(STORAGE_KEYS.CANDIDATES, JSON.stringify(candidates)),
  
  getVotes: (): Vote[] => JSON.parse(localStorage.getItem(STORAGE_KEYS.VOTES) || '[]'),
  setVotes: (votes: Vote[]) => localStorage.setItem(STORAGE_KEYS.VOTES, JSON.stringify(votes)),
  
  getAuditLogs: (): AuditLog[] => JSON.parse(localStorage.getItem(STORAGE_KEYS.AUDIT_LOGS) || '[]'),
  setAuditLogs: (logs: AuditLog[]) => localStorage.setItem(STORAGE_KEYS.AUDIT_LOGS, JSON.stringify(logs)),
  
  addAuditLog: (userId: string, action: string, details: string) => {
    const logs = storage.getAuditLogs();
    const newLog: AuditLog = {
      id: Math.random().toString(36).substr(2, 9),
      userId,
      action,
      details,
      timestamp: new Date().toISOString()
    };
    storage.setAuditLogs([newLog, ...logs]);
  },
  
  initialize: () => {
    const existingUsers = storage.getUsers();
    if (existingUsers.length === 0) {
      const defaultAdmin: User = {
        id: 'admin-1',
        matricNumber: 'ADMIN001',
        name: 'System Admin',
        role: 'ADMIN',
        password: 'admin' 
      };
      
      const demoStudent: User = {
        id: 'student-1',
        matricNumber: 'STU001',
        name: 'Demo Student',
        role: 'STUDENT',
        password: 'student',
        department: 'Computer Science'
      };

      storage.setUsers([defaultAdmin, demoStudent]);
      storage.addAuditLog('system', 'INITIALIZE', 'System initialized with default accounts');
    }
  }
};