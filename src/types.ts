export type UserRole = 'admin' | 'employee' | 'customer' | 'executive';

export interface StatusUpdate {
  id: string;
  content: string;
  date: string;
  author: string;
}

export interface ProjectData {
  id: string;
  name: string;
  clientName: string;
  budget: number;
  spent: number;
  status: 'Planning' | 'In Progress' | 'On Hold' | 'Completed';
  health: 'On Track' | 'At Risk' | 'Delayed';
  category: 'Commercial' | 'Residential' | 'Industrial' | 'Infrastructure';
  timeline: {
    start: string;
    end: string;
    progress: number;
    milestones?: {
      id: string;
      title: string;
      date: string;
      completed: boolean;
    }[];
  };
  risks: Risk[];
  statusUpdates?: StatusUpdate[];
}

export interface MitigationStep {
  id: string;
  description: string;
  owner: string;
  dueDate: string;
  status: 'Pending' | 'In Progress' | 'Completed';
}

export interface Risk {
  id: string;
  category: 'Financial' | 'Operational' | 'Legal' | 'Technical';
  impact: 'Low' | 'Medium' | 'High';
  probability: 'Low' | 'Medium' | 'High';
  description: string;
  severity: 'Low' | 'Medium' | 'High' | 'Critical';
  mitigation: string;
  mitigationSteps?: MitigationStep[];
}

export interface ChatMessage {
  role: 'user' | 'model';
  content: string;
}

export interface Document {
  id: string;
  name: string;
  type: 'Blueprint' | 'Contract' | 'Report' | 'Invoice';
  date: string;
  size: string;
}

export interface Meeting {
  id: string;
  title: string;
  date: string;
  time: string;
  consultant: string;
  status: 'Scheduled' | 'Completed' | 'Cancelled';
}

export interface SystemUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  lastActive: string;
}
