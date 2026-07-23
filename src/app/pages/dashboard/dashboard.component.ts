import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { TicketService } from '../../services/ticket.service';
import { AuthService } from '../../services/auth.service';
import { DashboardStats, Ticket } from '../../models/ticket.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="dashboard-page animate-fade-in">
      <!-- Header Banner -->
      <div class="welcome-banner glass-card">
        <div class="banner-content">
          <div class="user-greeting">
            <h1>Welcome back, <span class="highlight">{{ authService.currentUser()?.username }}</span>!</h1>
            <p class="subtitle">Here is your ticket activity and help desk status overview.</p>
          </div>
          <div class="banner-actions">
            <a routerLink="/tickets/new" class="btn btn-primary">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              Create New Ticket
            </a>
          </div>
        </div>
      </div>

      <!-- Stats Grid -->
      <div class="stats-grid">
        <div class="stat-card glass-card">
          <div class="stat-icon total-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/></svg>
          </div>
          <div class="stat-data">
            <span class="stat-value">{{ getTotalCount() }}</span>
            <span class="stat-label">Total Tickets</span>
          </div>
        </div>

        <div class="stat-card glass-card">
          <div class="stat-icon open-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
          </div>
          <div class="stat-data">
            <span class="stat-value text-open">{{ stats['Open'] || 0 }}</span>
            <span class="stat-label">Open</span>
          </div>
        </div>

        <div class="stat-card glass-card">
          <div class="stat-icon pending-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/></svg>
          </div>
          <div class="stat-data">
            <span class="stat-value text-pending">{{ stats['Pending'] || 0 }}</span>
            <span class="stat-label">Pending</span>
          </div>
        </div>

        <div class="stat-card glass-card">
          <div class="stat-icon resolved-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
          </div>
          <div class="stat-data">
            <span class="stat-value text-resolved">{{ stats['Resolved'] || 0 }}</span>
            <span class="stat-label">Resolved</span>
          </div>
        </div>

        <div class="stat-card glass-card">
          <div class="stat-icon closed-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
          </div>
          <div class="stat-data">
            <span class="stat-value text-closed">{{ stats['Closed'] || 0 }}</span>
            <span class="stat-label">Closed</span>
          </div>
        </div>
      </div>

      <!-- Quick Sections -->
      <div class="recent-section glass-card">
        <div class="section-header">
          <h2>Recent Tickets</h2>
          <a routerLink="/tickets" class="view-all-link">View All Tickets &rarr;</a>
        </div>

        <div *ngIf="isLoading" class="loading-state">
          <div class="spinner"></div>
          <span>Loading ticket status...</span>
        </div>

        <div *ngIf="!isLoading && recentTickets.length === 0" class="empty-state">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/></svg>
          <p>No tickets found yet. Create your first ticket to get started!</p>
          <a routerLink="/tickets/new" class="btn btn-primary btn-sm">Create Ticket</a>
        </div>

        <div *ngIf="!isLoading && recentTickets.length > 0" class="table-responsive">
          <table class="custom-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Title</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Created</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let t of recentTickets">
                <td class="font-mono">#{{ t.id }}</td>
                <td>
                  <a [routerLink]="['/tickets', t.id]" class="ticket-title-link">{{ t.title }}</a>
                </td>
                <td>
                  <span class="badge" [ngClass]="'badge-priority-' + (t.priority | lowercase)">
                    {{ t.priority }}
                  </span>
                </td>
                <td>
                  <span class="badge" [ngClass]="'badge-status-' + (t.status | lowercase)">
                    {{ t.status }}
                  </span>
                </td>
                <td class="text-muted">{{ t.dateCreated | date:'shortDate' }}</td>
                <td>
                  <a [routerLink]="['/tickets', t.id]" class="btn btn-secondary btn-sm">View Details</a>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dashboard-page {
      max-width: 1280px;
      margin: 0 auto;
      padding: 32px 24px;
      display: flex;
      flex-direction: column;
      gap: 32px;
    }

    .welcome-banner {
      background: linear-gradient(135deg, rgba(99, 102, 241, 0.15), rgba(6, 182, 212, 0.1));
      border: 1px solid rgba(99, 102, 241, 0.25);
    }

    .banner-content {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 20px;
      flex-wrap: wrap;
    }

    .user-greeting h1 {
      font-size: 1.8rem;
      font-weight: 700;
    }

    .highlight {
      color: var(--primary);
    }

    .subtitle {
      color: var(--text-muted);
      font-size: 0.95rem;
      margin-top: 4px;
    }

    /* Stats Grid */
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 20px;
    }

    .stat-card {
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 20px;
      transition: var(--transition);
    }

    .stat-card:hover {
      transform: translateY(-3px);
      border-color: var(--border-accent);
    }

    .stat-icon {
      width: 48px;
      height: 48px;
      border-radius: var(--radius-sm);
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .total-icon { background: rgba(99, 102, 241, 0.15); color: var(--primary); }
    .open-icon { background: rgba(16, 185, 129, 0.15); color: var(--status-open); }
    .pending-icon { background: rgba(245, 158, 11, 0.15); color: var(--status-pending); }
    .resolved-icon { background: rgba(139, 92, 246, 0.15); color: var(--status-resolved); }
    .closed-icon { background: rgba(100, 116, 139, 0.15); color: var(--status-closed); }

    .stat-data {
      display: flex;
      flex-direction: column;
    }

    .stat-value {
      font-size: 1.6rem;
      font-weight: 700;
      line-height: 1.2;
    }

    .stat-label {
      font-size: 0.85rem;
      color: var(--text-muted);
      font-weight: 500;
    }

    .text-open { color: var(--status-open); }
    .text-pending { color: var(--status-pending); }
    .text-resolved { color: var(--status-resolved); }
    .text-closed { color: var(--text-muted); }

    /* Recent Section */
    .section-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 20px;
    }

    .section-header h2 {
      font-size: 1.25rem;
      font-weight: 700;
    }

    .view-all-link {
      color: var(--primary);
      text-decoration: none;
      font-weight: 600;
      font-size: 0.9rem;
    }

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
      padding: 12px 16px;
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
export class DashboardComponent implements OnInit {
  public authService = inject(AuthService);
  private ticketService = inject(TicketService);

  public stats: DashboardStats = {};
  public recentTickets: Ticket[] = [];
  public isLoading = true;

  ngOnInit(): void {
    this.loadDashboardData();
  }

  private loadDashboardData(): void {
    this.isLoading = true;

    this.ticketService.getDashboardStats().subscribe({
      next: (data) => {
        this.stats = data;
      },
      error: (err) => console.error('Failed to load stats:', err)
    });

    this.ticketService.getTickets({ page: 1, pageSize: 5 }).subscribe({
      next: (res) => {
        this.recentTickets = res.items || [];
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Failed to load recent tickets:', err);
        this.isLoading = false;
      }
    });
  }

  public getTotalCount(): number {
    return Object.values(this.stats).reduce((a, b) => a + b, 0);
  }
}
