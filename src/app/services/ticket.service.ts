import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  Ticket,
  TicketQueryParameters,
  PaginatedResult,
  CreateTicketRequest,
  UpdateTicketRequest,
  AssignTicketRequest,
  TicketComment,
  CreateCommentRequest,
  TicketAttachment,
  TicketHistory,
  DashboardStats
} from '../models/ticket.model';

@Injectable({
  providedIn: 'root'
})
export class TicketService {
  private http = inject(HttpClient);
  private readonly API_URL = 'http://localhost:5055/api/tickets';

  public getDashboardStats(): Observable<DashboardStats> {
    return this.http.get<DashboardStats>(`${this.API_URL}/dashboard/stats`);
  }

  public getTickets(queryParams: TicketQueryParameters): Observable<PaginatedResult<Ticket>> {
    let params = new HttpParams();
    if (queryParams.search) params = params.set('search', queryParams.search);
    if (queryParams.status) params = params.set('status', queryParams.status);
    if (queryParams.priority) params = params.set('priority', queryParams.priority);
    if (queryParams.assignedSupportId) params = params.set('assignedSupportId', queryParams.assignedSupportId.toString());
    if (queryParams.sort) params = params.set('sort', queryParams.sort);
    if (queryParams.page) params = params.set('page', queryParams.page.toString());
    if (queryParams.pageSize) params = params.set('pageSize', queryParams.pageSize.toString());

    return this.http.get<PaginatedResult<Ticket>>(this.API_URL, { params });
  }

  public getTicketById(id: number): Observable<Ticket> {
    return this.http.get<Ticket>(`${this.API_URL}/${id}`);
  }

  public createTicket(dto: CreateTicketRequest): Observable<string> {
    return this.http.post(`${this.API_URL}`, dto, { responseType: 'text' });
  }

  public updateTicket(id: number, dto: UpdateTicketRequest): Observable<string> {
    return this.http.put(`${this.API_URL}/${id}`, dto, { responseType: 'text' });
  }

  public getAssignedTickets(): Observable<Ticket[]> {
    return this.http.get<Ticket[]>(`${this.API_URL}/assigned`);
  }

  public assignTicket(id: number, assignedSupportId: number | null): Observable<string> {
    const dto: AssignTicketRequest = { assignedSupportId };
    return this.http.put(`${this.API_URL}/${id}/assign`, dto, { responseType: 'text' });
  }

  public deleteTicket(id: number): Observable<string> {
    return this.http.delete(`${this.API_URL}/${id}`, { responseType: 'text' });
  }

  public getTicketHistory(id: number): Observable<TicketHistory[]> {
    return this.http.get<TicketHistory[]>(`${this.API_URL}/${id}/history`);
  }

  // Comments
  public getComments(ticketId: number): Observable<TicketComment[]> {
    return this.http.get<TicketComment[]>(`${this.API_URL}/${ticketId}/comments`);
  }

  public addComment(ticketId: number, dto: CreateCommentRequest): Observable<TicketComment> {
    return this.http.post<TicketComment>(`${this.API_URL}/${ticketId}/comments`, dto);
  }

  // Attachments
  public getAttachments(ticketId: number): Observable<TicketAttachment[]> {
    return this.http.get<TicketAttachment[]>(`${this.API_URL}/${ticketId}/attachments`);
  }

  public uploadAttachment(ticketId: number, file: File): Observable<TicketAttachment> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<TicketAttachment>(`${this.API_URL}/${ticketId}/attachments`, formData);
  }

  public downloadAttachment(ticketId: number, attachmentId: number): Observable<Blob> {
    return this.http.get(`${this.API_URL}/${ticketId}/attachments/${attachmentId}`, {
      responseType: 'blob'
    });
  }
}
