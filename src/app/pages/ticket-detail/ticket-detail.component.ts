import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { TicketService } from '../../services/ticket.service';
import { UserService } from '../../services/user.service';
import { AuthService } from '../../services/auth.service';
import { Ticket, TicketComment, TicketAttachment, TicketHistory, UpdateTicketRequest, TicketStatus, TicketPriority } from '../../models/ticket.model';
import { User } from '../../models/auth.model';

@Component({
  selector: 'app-ticket-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="ticket-detail-page animate-fade-in" *ngIf="ticket">
      <!-- Top Navigation & Actions -->
      <div class="top-bar">
        <a routerLink="/tickets" class="back-link">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>
          Back to Tickets
        </a>

        <div class="top-actions">
          <button *ngIf="canEdit()" class="btn btn-secondary btn-sm" (click)="toggleEditMode()">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
            {{ isEditing ? 'Cancel Edit' : 'Edit Ticket' }}
          </button>
        </div>
      </div>

      <!-- Main Layout Grid -->
      <div class="detail-grid">
        <!-- Left Main Column (Ticket Info & Content) -->
        <div class="main-column">
          <!-- Ticket Header Card -->
          <div class="glass-card ticket-card">
            <div class="ticket-header">
              <span class="ticket-id">Ticket #{{ ticket.id }}</span>
              <div class="badge-group">
                <span class="badge" [ngClass]="'badge-priority-' + (ticket.priority | lowercase)">
                  Priority: {{ ticket.priority }}
                </span>
                <span class="badge" [ngClass]="'badge-status-' + (ticket.status | lowercase)">
                  Status: {{ ticket.status }}
                </span>
              </div>
            </div>

            <!-- Display Mode -->
            <div *ngIf="!isEditing" class="ticket-body">
              <h1 class="ticket-title">{{ ticket.title }}</h1>
              <div class="ticket-meta">
                <span>Posted by <strong>{{ ticket.user?.username || 'User #' + ticket.userId }}</strong></span>
                <span>•</span>
                <span>Created {{ ticket.dateCreated | date:'medium' }}</span>
              </div>

              <div class="description-box">
                <h3>Description</h3>
                <p class="description-text">{{ ticket.description }}</p>
              </div>
            </div>

            <!-- Edit Mode Form -->
            <div *ngIf="isEditing" class="ticket-edit-form">
              <h3>Edit Ticket Details</h3>
              <div class="form-group">
                <label class="form-label">Title</label>
                <input type="text" class="form-control" [(ngModel)]="editDto.title" />
              </div>

              <div class="form-row">
                <div class="form-group">
                  <label class="form-label">Priority</label>
                  <select class="form-control" [(ngModel)]="editDto.priority">
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>

                <div class="form-group" *ngIf="authService.hasRole(['Admin', 'Support'])">
                  <label class="form-label">Status</label>
                  <select class="form-control" [(ngModel)]="editDto.status">
                    <option value="Open">Open</option>
                    <option value="Pending">Pending</option>
                    <option value="Resolved">Resolved</option>
                    <option value="Closed">Closed</option>
                  </select>
                </div>
              </div>

              <div class="form-group">
                <label class="form-label">Description</label>
                <textarea class="form-control" rows="5" [(ngModel)]="editDto.description"></textarea>
              </div>

              <div class="form-actions">
                <button class="btn btn-secondary btn-sm" (click)="isEditing = false">Cancel</button>
                <button class="btn btn-primary btn-sm" (click)="saveTicketUpdate()">Save Changes</button>
              </div>
            </div>
          </div>

          <!-- Tabs Section (Comments, Attachments, History) -->
          <div class="glass-card tab-card">
            <div class="tab-header">
              <button class="tab-btn" [class.active]="activeTab === 'comments'" (click)="activeTab = 'comments'">
                Comments ({{ comments.length }})
              </button>
              <button class="tab-btn" [class.active]="activeTab === 'attachments'" (click)="activeTab = 'attachments'">
                Attachments ({{ attachments.length }})
              </button>
              <button *ngIf="authService.hasRole(['Admin'])" class="tab-btn" [class.active]="activeTab === 'history'" (click)="activeTab = 'history'">
                Status History ({{ history.length }})
              </button>
            </div>

            <!-- Comments Tab -->
            <div *ngIf="activeTab === 'comments'" class="tab-content">
              <!-- Add Comment Box -->
              <div class="add-comment-box">
                <textarea
                  class="form-control"
                  rows="3"
                  placeholder="Write a comment or response..."
                  [(ngModel)]="newCommentText"
                ></textarea>
                <div class="comment-actions">
                  <button class="btn btn-primary btn-sm" [disabled]="!newCommentText.trim() || isPostingComment" (click)="submitComment()">
                    Post Comment
                  </button>
                </div>
              </div>

              <!-- Comments List -->
              <div class="comments-list">
                <div *ngFor="let c of comments" class="comment-item">
                  <div class="comment-avatar">
                    {{ (c.user?.username || 'U')[0].toUpperCase() }}
                  </div>
                  <div class="comment-body">
                    <div class="comment-meta">
                      <span class="comment-author">{{ c.user?.username || 'User #' + c.userId }}</span>
                      <span *ngIf="c.user?.role" class="badge badge-role badge-xs">{{ c.user?.role }}</span>
                      <span class="comment-date">{{ c.createdAt | date:'short' }}</span>
                    </div>
                    <p class="comment-text">{{ c.comment }}</p>
                  </div>
                </div>

                <div *ngIf="comments.length === 0" class="empty-tab-state">
                  No comments posted yet. Be the first to comment!
                </div>
              </div>
            </div>

            <!-- Attachments Tab -->
            <div *ngIf="activeTab === 'attachments'" class="tab-content">
              <!-- Upload Control -->
              <div class="upload-box">
                <input type="file" #fileInput style="display: none;" (change)="onFileSelected($event)" />
                <button class="btn btn-secondary btn-sm" (click)="fileInput.click()" [disabled]="isUploading">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
                  Upload File Attachment
                </button>
                <span class="upload-hint">Attach relevant log files, screenshots, or documents.</span>
              </div>

              <!-- Attachments List -->
              <div class="attachments-list">
                <div *ngFor="let a of attachments" class="attachment-item">
                  <div class="attachment-icon">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><polyline points="13 2 13 9 20 9"/></svg>
                  </div>
                  <div class="attachment-info">
                    <span class="attachment-name">{{ a.fileName }}</span>
                    <span class="attachment-meta">Uploaded {{ a.dateUploaded | date:'short' }}</span>
                  </div>
                  <button class="btn btn-secondary btn-sm" (click)="downloadAttachment(a)">
                    Download
                  </button>
                </div>

                <div *ngIf="attachments.length === 0" class="empty-tab-state">
                  No attachments uploaded for this ticket.
                </div>
              </div>
            </div>

            <!-- History Tab -->
            <div *ngIf="activeTab === 'history'" class="tab-content">
              <div class="history-timeline">
                <div *ngFor="let h of history" class="history-item">
                  <div class="timeline-dot"></div>
                  <div class="history-content">
                    <div class="history-meta">
                      <strong>{{ h.changedBy }}</strong> changed status from
                      <span class="badge badge-status-closed">{{ h.oldStatus }}</span> to
                      <span class="badge badge-status-open">{{ h.newStatus }}</span>
                    </div>
                    <span class="history-date">{{ h.changedAt | date:'medium' }}</span>
                  </div>
                </div>

                <div *ngIf="history.length === 0" class="empty-tab-state">
                  No status changes recorded in audit history.
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Right Side Panel (Assignment & Quick Metadata) -->
        <div class="side-column">
          <!-- Support Assignment Card -->
          <div class="glass-card side-card" *ngIf="authService.hasRole(['Admin', 'Support'])">
            <h3>Support Assignment</h3>
            <div class="assignment-info">
              <label class="form-label">Assigned Agent</label>
              <div class="assignment-status" *ngIf="ticket.assignedSupport">
                <div class="agent-avatar">
                  {{ ticket.assignedSupport.username[0].toUpperCase() }}
                </div>
                <div>
                  <div class="agent-name">{{ ticket.assignedSupport.username }}</div>
                  <div class="agent-email">{{ ticket.assignedSupport.email }}</div>
                </div>
              </div>

              <div *ngIf="!ticket.assignedSupport" class="unassigned-notice">
                Ticket is currently unassigned.
              </div>
            </div>

            <div class="assign-controls" *ngIf="authService.hasRole(['Admin', 'Support'])">
              <select class="form-control" [(ngModel)]="selectedSupportId">
                <option [ngValue]="null">-- Select Support Agent --</option>
                <option *ngFor="let u of supportUsers" [value]="u.id">
                  {{ u.username }} ({{ u.role }})
                </option>
              </select>

              <button class="btn btn-primary btn-sm btn-block" (click)="assignSupport()">
                Update Assignment
              </button>
            </div>
          </div>

          <!-- Metadata Summary -->
          <div class="glass-card side-card">
            <h3>Ticket Details</h3>
            <div class="meta-list">
              <div class="meta-item">
                <span class="meta-label">Ticket ID</span>
                <span class="meta-value font-mono">#{{ ticket.id }}</span>
              </div>
              <div class="meta-item">
                <span class="meta-label">Status</span>
                <span class="meta-value">
                  <span class="badge" [ngClass]="'badge-status-' + (ticket.status | lowercase)">{{ ticket.status }}</span>
                </span>
              </div>
              <div class="meta-item">
                <span class="meta-label">Priority</span>
                <span class="meta-value">
                  <span class="badge" [ngClass]="'badge-priority-' + (ticket.priority | lowercase)">{{ ticket.priority }}</span>
                </span>
              </div>
              <div class="meta-item">
                <span class="meta-label">Created</span>
                <span class="meta-value">{{ ticket.dateCreated | date:'short' }}</span>
              </div>
              <div class="meta-item">
                <span class="meta-label">Last Updated</span>
                <span class="meta-value">{{ ticket.dateUpdated | date:'short' }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .ticket-detail-page {
      max-width: 1280px;
      margin: 0 auto;
      padding: 32px 24px;
      display: flex;
      flex-direction: column;
      gap: 24px;
    }

    .top-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .back-link {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      color: var(--text-muted);
      text-decoration: none;
      font-weight: 500;
    }
    .back-link:hover { color: var(--text-main); }

    .detail-grid {
      display: grid;
      grid-template-columns: 1fr 340px;
      gap: 24px;
    }

    @media (max-width: 900px) {
      .detail-grid {
        grid-template-columns: 1fr;
      }
    }

    .ticket-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 16px;
    }

    .ticket-id {
      font-family: monospace;
      color: var(--text-muted);
      font-size: 1.1rem;
      font-weight: 600;
    }

    .badge-group {
      display: flex;
      gap: 8px;
    }

    .ticket-title {
      font-size: 1.8rem;
      font-weight: 700;
      margin-bottom: 8px;
    }

    .ticket-meta {
      display: flex;
      gap: 8px;
      color: var(--text-muted);
      font-size: 0.88rem;
      margin-bottom: 24px;
    }

    .description-box h3 {
      font-size: 1rem;
      font-weight: 600;
      color: var(--text-muted);
      margin-bottom: 8px;
    }

    .description-text {
      white-space: pre-wrap;
      line-height: 1.7;
      color: var(--text-main);
    }

    /* Tabs */
    .tab-card {
      margin-top: 24px;
      padding: 0;
      overflow: hidden;
    }

    .tab-header {
      display: flex;
      border-bottom: 1px solid var(--border-color);
      background: rgba(15, 23, 42, 0.4);
    }

    .tab-btn {
      padding: 16px 24px;
      background: none;
      border: none;
      color: var(--text-muted);
      font-weight: 600;
      font-size: 0.92rem;
      cursor: pointer;
      border-bottom: 2px solid transparent;
      transition: var(--transition);
      font-family: inherit;
    }

    .tab-btn:hover { color: var(--text-main); }
    .tab-btn.active {
      color: var(--primary);
      border-bottom-color: var(--primary);
      background: rgba(99, 102, 241, 0.08);
    }

    .tab-content {
      padding: 24px;
    }

    .add-comment-box {
      margin-bottom: 24px;
    }

    .comment-actions {
      display: flex;
      justify-content: flex-end;
      margin-top: 10px;
    }

    .comments-list {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .comment-item {
      display: flex;
      gap: 14px;
      padding: 16px;
      background: rgba(15, 23, 42, 0.5);
      border-radius: var(--radius-sm);
      border: 1px solid var(--border-color);
    }

    .comment-avatar {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      background: linear-gradient(135deg, var(--primary), var(--secondary));
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 700;
      color: #fff;
      flex-shrink: 0;
    }

    .comment-meta {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 6px;
    }

    .comment-author {
      font-weight: 600;
      font-size: 0.92rem;
    }

    .comment-date {
      color: var(--text-dim);
      font-size: 0.78rem;
    }

    .comment-text {
      font-size: 0.92rem;
      white-space: pre-wrap;
    }

    .badge-xs {
      font-size: 0.68rem;
      padding: 2px 6px;
    }

    /* Attachments */
    .upload-box {
      display: flex;
      align-items: center;
      gap: 16px;
      margin-bottom: 24px;
      padding-bottom: 16px;
      border-bottom: 1px solid var(--border-color);
    }

    .upload-hint {
      font-size: 0.85rem;
      color: var(--text-muted);
    }

    .attachments-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .attachment-item {
      display: flex;
      align-items: center;
      gap: 14px;
      padding: 12px 16px;
      background: rgba(15, 23, 42, 0.5);
      border-radius: var(--radius-sm);
      border: 1px solid var(--border-color);
    }

    .attachment-icon {
      color: var(--primary);
    }

    .attachment-info {
      flex: 1;
      display: flex;
      flex-direction: column;
    }

    .attachment-name {
      font-weight: 600;
      font-size: 0.9rem;
    }

    .attachment-meta {
      font-size: 0.78rem;
      color: var(--text-dim);
    }

    /* History */
    .history-timeline {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .history-item {
      display: flex;
      align-items: center;
      gap: 14px;
    }

    .timeline-dot {
      width: 10px;
      height: 10px;
      border-radius: 50%;
      background: var(--primary);
      box-shadow: 0 0 8px var(--primary);
    }

    .history-date {
      font-size: 0.78rem;
      color: var(--text-dim);
    }

    /* Side Panel */
    .side-column {
      display: flex;
      flex-direction: column;
      gap: 24px;
    }

    .side-card h3 {
      font-size: 1.1rem;
      font-weight: 700;
      margin-bottom: 16px;
    }

    .agent-avatar {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      background: var(--secondary);
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 700;
      color: #fff;
    }

    .assignment-status {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 16px;
    }

    .unassigned-notice {
      color: var(--text-muted);
      font-style: italic;
      margin-bottom: 16px;
      font-size: 0.88rem;
    }

    .btn-block { width: 100%; margin-top: 10px; }

    .meta-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .meta-item {
      display: flex;
      justify-content: space-between;
      font-size: 0.88rem;
    }

    .meta-label { color: var(--text-muted); }
    .meta-value { font-weight: 600; }

    .form-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
    }

    .empty-tab-state {
      padding: 30px;
      text-align: center;
      color: var(--text-muted);
      font-size: 0.9rem;
    }
  `]
})
export class TicketDetailComponent implements OnInit {
  public authService = inject(AuthService);
  private ticketService = inject(TicketService);
  private userService = inject(UserService);
  private route = inject(ActivatedRoute);

  public ticket: Ticket | null = null;
  public comments: TicketComment[] = [];
  public attachments: TicketAttachment[] = [];
  public history: TicketHistory[] = [];
  public supportUsers: User[] = [];

  public activeTab: 'comments' | 'attachments' | 'history' = 'comments';
  public isEditing = false;
  public newCommentText = '';
  public isPostingComment = false;
  public isUploading = false;
  public selectedSupportId: number | null = null;

  public editDto: UpdateTicketRequest = {
    title: '',
    description: '',
    priority: 'Medium',
    status: 'Open'
  };

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      const ticketId = parseInt(idParam, 10);
      this.loadTicketDetails(ticketId);
    }

    if (this.authService.hasRole(['Admin', 'Support'])) {
      this.loadSupportUsers();
    }
  }

  public loadTicketDetails(id: number): void {
    this.ticketService.getTicketById(id).subscribe({
      next: (data) => {
        this.ticket = data;
        this.selectedSupportId = data.assignedSupportId || null;
        this.editDto = {
          title: data.title,
          description: data.description,
          priority: data.priority,
          status: data.status
        };

        this.loadComments(id);
        this.loadAttachments(id);

        if (this.authService.hasRole(['Admin'])) {
          this.loadHistory(id);
        }
      },
      error: (err) => alert('Failed to load ticket details: ' + (err.error || err.message))
    });
  }

  private loadComments(ticketId: number): void {
    this.ticketService.getComments(ticketId).subscribe({
      next: (res) => this.comments = res || [],
      error: (err) => console.error('Comments load error', err)
    });
  }

  private loadAttachments(ticketId: number): void {
    this.ticketService.getAttachments(ticketId).subscribe({
      next: (res) => this.attachments = res || [],
      error: (err) => console.error('Attachments load error', err)
    });
  }

  private loadHistory(ticketId: number): void {
    this.ticketService.getTicketHistory(ticketId).subscribe({
      next: (res) => this.history = res || [],
      error: (err) => console.error('History load error', err)
    });
  }

  private loadSupportUsers(): void {
    this.userService.getAllUsers().subscribe({
      next: (users) => {
        this.supportUsers = users.filter(u => u.role === 'Support' || u.role === 'Admin');
      },
      error: (err) => console.error('Failed to load support users', err)
    });
  }

  public canEdit(): boolean {
    if (!this.ticket) return false;
    const role = this.authService.userRole();
    if (role === 'Admin' || role === 'Support') return true;
    const currentUserId = this.authService.currentUser() ? parseInt(this.authService.currentUser()!.token, 10) : 0; // Or check ticket.userId
    return this.ticket.status === 'Open';
  }

  public toggleEditMode(): void {
    this.isEditing = !this.isEditing;
  }

  public saveTicketUpdate(): void {
    if (!this.ticket) return;

    this.ticketService.updateTicket(this.ticket.id, this.editDto).subscribe({
      next: () => {
        this.isEditing = false;
        this.loadTicketDetails(this.ticket!.id);
      },
      error: (err) => alert('Failed to update ticket: ' + (err.error || err.message))
    });
  }

  public assignSupport(): void {
    if (!this.ticket) return;

    this.ticketService.assignTicket(this.ticket.id, this.selectedSupportId).subscribe({
      next: () => {
        alert('Ticket assignment updated successfully');
        this.loadTicketDetails(this.ticket!.id);
      },
      error: (err) => alert('Failed to assign ticket: ' + (err.error || err.message))
    });
  }

  public submitComment(): void {
    if (!this.ticket || !this.newCommentText.trim()) return;

    this.isPostingComment = true;
    this.ticketService.addComment(this.ticket.id, { comment: this.newCommentText }).subscribe({
      next: () => {
        this.newCommentText = '';
        this.isPostingComment = false;
        this.loadComments(this.ticket!.id);
      },
      error: (err) => {
        this.isPostingComment = false;
        alert('Failed to post comment: ' + (err.error || err.message));
      }
    });
  }

  public onFileSelected(event: any): void {
    const file: File = event.target.files[0];
    if (!file || !this.ticket) return;

    this.isUploading = true;
    this.ticketService.uploadAttachment(this.ticket.id, file).subscribe({
      next: () => {
        this.isUploading = false;
        this.loadAttachments(this.ticket!.id);
      },
      error: (err) => {
        this.isUploading = false;
        alert('File upload failed: ' + (err.error || err.message));
      }
    });
  }

  public downloadAttachment(att: TicketAttachment): void {
    if (!this.ticket) return;

    this.ticketService.downloadAttachment(this.ticket.id, att.id).subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = att.fileName;
        a.click();
        window.URL.revokeObjectURL(url);
      },
      error: (err) => alert('Failed to download attachment')
    });
  }
}
