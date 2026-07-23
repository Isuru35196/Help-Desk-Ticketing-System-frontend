import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { UserService } from '../../services/user.service';
import { User } from '../../models/auth.model';

@Component({
  selector: 'app-user-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="user-mgmt-page animate-fade-in">
      <div class="page-header">
        <div>
          <h1>User Management</h1>
          <p class="subtitle">Manage system users, change roles, and oversee accounts.</p>
        </div>
      </div>

      <div class="glass-card table-card">
        <div *ngIf="isLoading" class="loading-state">
          <div class="spinner"></div>
          <span>Loading users...</span>
        </div>

        <div *ngIf="!isLoading && users.length === 0" class="empty-state">
          No registered users found.
        </div>

        <div *ngIf="!isLoading && users.length > 0" class="table-responsive">
          <table class="custom-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Username</th>
                <th>Email</th>
                <th>Role</th>
                <th class="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let user of users">
                <td class="font-mono">#{{ user.id }}</td>
                <td class="font-semibold">{{ user.username }}</td>
                <td class="text-muted">{{ user.email }}</td>
                <td>
                  <select
                    class="form-control role-select"
                    [ngModel]="user.role"
                    (ngModelChange)="onRoleChange(user.id, $event)"
                  >
                    <option value="User">User</option>
                    <option value="Support">Support</option>
                    <option value="Admin">Admin</option>
                  </select>
                </td>
                <td class="text-right">
                  <button class="btn btn-danger btn-sm" (click)="deleteUser(user)">Delete</button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .user-mgmt-page {
      max-width: 1100px;
      margin: 0 auto;
      padding: 32px 24px;
      display: flex;
      flex-direction: column;
      gap: 24px;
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

    .table-responsive { overflow-x: auto; }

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

    .font-semibold { font-weight: 600; }
    .font-mono { font-family: monospace; color: var(--text-muted); }
    .text-right { text-align: right; }

    .role-select {
      max-width: 140px;
      padding: 6px 12px;
      font-size: 0.85rem;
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
export class UserManagementComponent implements OnInit {
  private userService = inject(UserService);

  public users: User[] = [];
  public isLoading = true;

  ngOnInit(): void {
    this.loadUsers();
  }

  public loadUsers(): void {
    this.isLoading = true;
    this.userService.getAllUsers().subscribe({
      next: (res) => {
        this.users = res || [];
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Failed to load users', err);
        this.isLoading = false;
      }
    });
  }

  public onRoleChange(userId: number, newRole: string): void {
    this.userService.updateUserRole(userId, newRole).subscribe({
      next: () => {
        const u = this.users.find(x => x.id === userId);
        if (u) u.role = newRole;
      },
      error: (err) => alert('Failed to update role: ' + (err.error || err.message))
    });
  }

  public deleteUser(user: User): void {
    if (!confirm(`Are you sure you want to delete user '${user.username}'?`)) return;

    this.userService.deleteUser(user.id).subscribe({
      next: () => {
        this.loadUsers();
      },
      error: (err) => alert('Failed to delete user: ' + (err.error || err.message))
    });
  }
}
