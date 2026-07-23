import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { TicketService } from '../../services/ticket.service';
import { AuthService } from '../../services/auth.service';
import { Ticket, TicketQueryParameters } from '../../models/ticket.model';

@Component({
  selector: 'app-ticket-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="ticket-list-page animate-fade-in">
      <!-- Header -->
      <div class="page-header">
        <div>
          <h1>{{ isAssignedOnly ? 'Assigned Tickets' : 'All Support Tickets' }}</h1>
          <p class="subtitle">Search, filter, and manage your help desk tickets.</p>
        </div>

        <a routerLink="/tickets/new" class="btn btn-primary">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          New Ticket
        </a>
      </div>

      <!-- Filters Bar -->
      <div class="filters-card glass-card">
        <div class="filter-row">
          <div class="search-box">
            <svg class="search-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            <input
              type="text"
              class="form-control search-input"
              placeholder="Search tickets by title or description..."
              [(ngModel)]="queryParams.search"
              (keyup.enter)="applyFilters()"
            />
          </div>

          <div class="filter-group">
            <select class="form-control" [(ngModel)]="queryParams.status" (change)="applyFilters()">
              <option value="">All Statuses</option>
              <option value="Open">Open</option>
              <option value="Pending">Pending</option>
              <option value="Resolved">Resolved</option>
              <option value="Closed">Closed</option>
            </select>
          </div>

          <div class="filter-group">
            <select class="form-control" [(ngModel)]="queryParams.priority" (change)="applyFilters()">
              <option value="">All Priorities</option>
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>
          </div>

          <button class="btn btn-secondary btn-sm" (click)="resetFilters()">Reset</button>
        </div>
      </div>

      <!-- Table Section -->
      <div class="table-card glass-card">
        <div *ngIf="isLoading" class="loading-state">
          <div class="spinner"></div>
          <span>Loading tickets...</span>
        </div>

        <div *ngIf="!isLoading && tickets.length === 0" class="empty-state">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
          <p>No tickets match your filters.</p>
        </div>

        <div *ngIf="!isLoading && tickets.length > 0" class="table-responsive">
          <table class="custom-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Title</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Created By</th>
                <th>Assigned To</th>
                <th>Updated</th>
                <th class="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let ticket of tickets">
                <td class="font-mono">#{{ ticket.id }}</td>
                <td>
                  <a [routerLink]="['/tickets', ticket.id]" class="ticket-title-link">{{ ticket.title }}</a>
                </td>
                <td>
                  <span class="badge" [ngClass]="'badge-priority-' + (ticket.priority | lowercase)">
                    {{ ticket.priority }}
                  </span>
                </td>
                <td>
                  <span class="badge" [ngClass]="'badge-status-' + (ticket.status | lowercase)">
                    {{ ticket.status }}
                  </span>
                </td>
                <td>{{ ticket.user?.username || 'User #' + ticket.userId }}</td>
                <td>
                  <span *ngIf="ticket.assignedSupport" class="user-chip">
                    {{ ticket.assignedSupport.username }}
                  </span>
                  <span *ngIf="!ticket.assignedSupport" class="text-muted italic">Unassigned</span>
                </td>
                <td class="text-muted">{{ ticket.dateUpdated | date:'short' }}</td>
                <td class="text-right">
                  <div class="action-buttons">
                    <a [routerLink]="['/tickets', ticket.id]" class="btn btn-secondary btn-sm">View</a>
                    <button *ngIf="authService.hasRole(['Admin'])" class="btn btn-danger btn-sm" (click)="deleteTicket(ticket.id)">Delete</button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Pagination -->
        <div *ngIf="totalPages > 1" class="pagination-bar">
          <span class="pagination-info">Showing Page {{ page }} of {{ totalPages }} ({{ totalCount }} total tickets)</span>
          <div class="pagination-controls">
            <button class="btn btn-secondary btn-sm" [disabled]="page <= 1" (click)="goToPage(page - 1)">Previous</button>
            <button class="btn btn-secondary btn-sm" [disabled]="page >= totalPages" (click)="goToPage(page + 1)">Next</button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .ticket-list-page {
      max-width: 1280px;
      margin: 0 auto;
      padding: 32px 24px;
      display: flex;
      flex-direction: column;
      gap: 24px;
    }

    .page-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 20px;
    }

    .page-header h1 {
      font-size: 1.8rem;
      font-weight: 700;
    }

    .subtitle {
      color: var(--text-muted);
      font-size: 0.95rem;
      margin-top: 4px;
    }

    /* Filters Bar */
    .filter-row {
      display: flex;
      align-items: center;
      gap: 16px;
      flex-wrap: wrap;
    }

    .search-box {
      position: relative;
      flex: 1;
      min-width: 260px;
    }

    .search-icon {
      position: absolute;
      left: 14px;
      top: 50%;
      transform: translateY(-50%);
      color: var(--text-muted);
    }

    .search-input {
      padding-left: 42px;
    }

    .filter-group select {
      min-width: 150px;
    }

    /* Table & Actions */
    .table-responsive {
      overflow-x: auto;
    }

    .custom-table {
      width: 100%;
      border-collapse: collapse;
      text-align: left;
      font-size: 0.92rem;
    }

    .custom-table th {
      padding: 14px 16px;
      color: var(--text-muted);
      font-size: 0.8rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      border-bottom: 1px solid var(--border-color);
    }

    .custom-table td {
      padding: 16px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.04);
    }

    .custom-table tbody tr:hover {
      background: rgba(255, 255, 255, 0.02);
    }

    .ticket-title-link {
      color: var(--text-main);
      text-decoration: none;
      font-weight: 600;
    }
    .ticket-title-link:hover {
      color: var(--primary);
    }

    .font-mono {
      font-family: monospace;
      color: var(--text-muted);
    }

    .text-right { text-align: right; }
    .italic { font-style: italic; }

    .action-buttons {
      display: inline-flex;
      gap: 8px;
    }

    .user-chip {
      background: rgba(99, 102, 241, 0.12);
      color: #a5b4fc;
      padding: 4px 8px;
      border-radius: 6px;
      font-size: 0.82rem;
    }

    /* Pagination */
    .pagination-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-top: 20px;
      padding-top: 16px;
      border-top: 1px solid var(--border-color);
    }

    .pagination-info {
      font-size: 0.88rem;
      color: var(--text-muted);
    }

    .pagination-controls {
      display: flex;
      gap: 8px;
    }

    .loading-state, .empty-state {
      text-align: center;
      padding: 40px;
      color: var(--text-muted);
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 12px;
    }

    .spinner {
      width: 32px;
      height: 32px;
      border: 3px solid rgba(255,255,255,0.1);
      border-top-color: var(--primary);
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
    }
    @keyframes spin { to { transform: rotate(360deg); } }
  `]
})
export class TicketListComponent implements OnInit {
  public authService = inject(AuthService);
  private ticketService = inject(TicketService);
  private route = inject(ActivatedRoute);

  public tickets: Ticket[] = [];
  public isLoading = true;
  public isAssignedOnly = false;

  public queryParams: TicketQueryParameters = {
    search: '',
    status: '',
    priority: '',
    page: 1,
    pageSize: 10
  };

  public totalCount = 0;
  public totalPages = 1;
  public page = 1;

  ngOnInit(): void {
    this.route.url.subscribe(segments => {
      this.isAssignedOnly = segments.some(s => s.path === 'assigned-tickets');
      this.loadTickets();
    });
  }

  public loadTickets(): void {
    this.isLoading = true;

    if (this.isAssignedOnly) {
      this.ticketService.getAssignedTickets().subscribe({
        next: (data) => {
          this.tickets = data;
          this.totalCount = data.length;
          this.totalPages = 1;
          this.isLoading = false;
        },
        error: (err) => {
          console.error('Failed to load assigned tickets:', err);
          this.isLoading = false;
        }
      });
    } else {
      this.ticketService.getTickets(this.queryParams).subscribe({
        next: (res) => {
          this.tickets = res.items || [];
          this.totalCount = res.totalCount || 0;
          this.totalPages = res.totalPages || 1;
          this.page = res.page || 1;
          this.isLoading = false;
        },
        error: (err) => {
          console.error('Failed to load tickets:', err);
          this.isLoading = false;
        }
      });
    }
  }

  public applyFilters(): void {
    this.queryParams.page = 1;
    this.loadTickets();
  }

  public resetFilters(): void {
    this.queryParams = { search: '', status: '', priority: '', page: 1, pageSize: 10 };
    this.loadTickets();
  }

  public goToPage(p: number): void {
    if (p < 1 || p > this.totalPages) return;
    this.queryParams.page = p;
    this.loadTickets();
  }

  public deleteTicket(id: number): void {
    if (!confirm(`Are you sure you want to delete Ticket #${id}?`)) return;

    this.ticketService.deleteTicket(id).subscribe({
      next: () => {
        this.loadTickets();
      },
      error: (err) => alert('Failed to delete ticket: ' + (err.error || err.message))
    });
  }
}
