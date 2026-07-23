import { User } from './auth.model';

export type TicketStatus = 'Open' | 'Pending' | 'Resolved' | 'Closed';
export type TicketPriority = 'Low' | 'Medium' | 'High';

export interface Ticket {
  id: number;
  title: string;
  description: string;
  status: TicketStatus;
  priority: TicketPriority;
  dateCreated: string;
  dateUpdated: string;
  userId?: number;
  user?: User;
  assignedSupportId?: number | null;
  assignedSupport?: User | null;
  assignmentDate?: string | null;
}

export interface TicketQueryParameters {
  search?: string;
  status?: string;
  priority?: string;
  assignedSupportId?: number;
  sort?: string;
  page?: number;
  pageSize?: number;
}

export interface PaginatedResult<T> {
  items: T[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface CreateTicketRequest {
  title: string;
  description: string;
  priority: TicketPriority;
}

export interface UpdateTicketRequest {
  title: string;
  description: string;
  priority: TicketPriority;
  status: TicketStatus;
}

export interface AssignTicketRequest {
  assignedSupportId: number | null;
}

export interface TicketComment {
  id: number;
  comment: string;
  createdAt: string;
  ticketId: number;
  userId: number;
  user?: User;
}

export interface CreateCommentRequest {
  comment: string;
}

export interface TicketAttachment {
  id: number;
  fileName: string;
  fileType: string;
  dateUploaded: string;
  ticketId: number;
}

export interface TicketHistory {
  id: number;
  ticketId: number;
  changedBy: string;
  oldStatus: string;
  newStatus: string;
  changedAt: string;
}

export interface DashboardStats {
  [key: string]: number;
}
