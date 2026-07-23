import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { TicketService } from '../../services/ticket.service';
import { CreateTicketRequest, TicketPriority } from '../../models/ticket.model';

@Component({
  selector: 'app-ticket-create',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="ticket-create-page animate-fade-in">
      <div class="form-card glass-card">
        <div class="form-header">
          <h2>Create Support Ticket</h2>
          <p class="subtitle">Please provide clear details about the issue you are experiencing.</p>
        </div>

        <div *ngIf="errorMessage" class="alert alert-error">
          <span>{{ errorMessage }}</span>
        </div>

        <form (ngSubmit)="onSubmit()" #createForm="ngForm">
          <div class="form-group">
            <label class="form-label" for="title">Ticket Title</label>
            <input
              type="text"
              id="title"
              name="title"
              class="form-control"
              [(ngModel)]="dto.title"
              required
              minlength="3"
              maxlength="100"
              placeholder="e.g. Cannot connect to VPN server in Colombo office"
            />
            <span class="field-hint">Must be between 3 and 100 characters.</span>
          </div>

          <div class="form-group">
            <label class="form-label" for="priority">Priority Level</label>
            <select
              id="priority"
              name="priority"
              class="form-control"
              [(ngModel)]="dto.priority"
              required
            >
              <option value="Low">Low - Minor issue or request</option>
              <option value="Medium">Medium - Normal operational impact</option>
              <option value="High">High - Critical business interruption</option>
            </select>
          </div>

          <div class="form-group">
            <label class="form-label" for="description">Detailed Description</label>
            <textarea
              id="description"
              name="description"
              rows="6"
              class="form-control"
              [(ngModel)]="dto.description"
              required
              minlength="10"
              maxlength="1000"
              placeholder="Describe what happened, error messages, and steps to reproduce..."
            ></textarea>
            <span class="field-hint">Must be between 10 and 1000 characters.</span>
          </div>

          <div class="form-actions">
            <a routerLink="/tickets" class="btn btn-secondary">Cancel</a>
            <button type="submit" class="btn btn-primary" [disabled]="createForm.invalid || isSubmitting">
              <span *ngIf="!isSubmitting">Submit Ticket</span>
              <span *ngIf="isSubmitting" class="spinner"></span>
            </button>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .ticket-create-page {
      max-width: 720px;
      margin: 40px auto;
      padding: 0 24px;
    }

    .form-header {
      margin-bottom: 28px;
    }

    .form-header h2 {
      font-size: 1.6rem;
      font-weight: 700;
    }

    .subtitle {
      color: var(--text-muted);
      font-size: 0.92rem;
      margin-top: 4px;
    }

    .field-hint {
      display: block;
      font-size: 0.78rem;
      color: var(--text-dim);
      margin-top: 4px;
    }

    .form-actions {
      display: flex;
      align-items: center;
      justify-content: flex-end;
      gap: 12px;
      margin-top: 28px;
    }

    .alert {
      padding: 12px 16px;
      border-radius: var(--radius-sm);
      font-size: 0.88rem;
      margin-bottom: 20px;
    }
    .alert-error {
      background: rgba(239, 68, 68, 0.15);
      color: #fca5a5;
      border: 1px solid rgba(239, 68, 68, 0.3);
    }

    .spinner {
      display: inline-block;
      width: 18px;
      height: 18px;
      border: 2px solid rgba(255,255,255,0.3);
      border-radius: 50%;
      border-top-color: #fff;
      animation: spin 0.8s linear infinite;
    }
    @keyframes spin { to { transform: rotate(360deg); } }
  `]
})
export class TicketCreateComponent {
  private ticketService = inject(TicketService);
  private router = inject(Router);

  public dto: CreateTicketRequest = {
    title: '',
    description: '',
    priority: 'Medium'
  };

  public isSubmitting = false;
  public errorMessage = '';

  public onSubmit(): void {
    if (!this.dto.title || !this.dto.description) return;

    this.isSubmitting = true;
    this.errorMessage = '';

    this.ticketService.createTicket(this.dto).subscribe({
      next: () => {
        this.isSubmitting = false;
        this.router.navigate(['/tickets']);
      },
      error: (err) => {
        this.isSubmitting = false;
        this.errorMessage = err.error || 'Failed to create ticket. Please check form input.';
      }
    });
  }
}
