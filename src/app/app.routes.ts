import { Routes } from '@angular/router';
import { LoginComponent } from './pages/login/login.component';
import { RegisterComponent } from './pages/register/register.component';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { TicketListComponent } from './pages/ticket-list/ticket-list.component';
import { TicketCreateComponent } from './pages/ticket-create/ticket-create.component';
import { TicketDetailComponent } from './pages/ticket-detail/ticket-detail.component';
import { UserManagementComponent } from './pages/user-management/user-management.component';
import { authGuard, roleGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  {
    path: 'dashboard',
    component: DashboardComponent,
    canActivate: [authGuard]
  },
  {
    path: 'tickets',
    component: TicketListComponent,
    canActivate: [authGuard]
  },
  {
    path: 'tickets/new',
    component: TicketCreateComponent,
    canActivate: [authGuard]
  },
  {
    path: 'tickets/:id',
    component: TicketDetailComponent,
    canActivate: [authGuard]
  },
  {
    path: 'assigned-tickets',
    component: TicketListComponent,
    canActivate: [authGuard, roleGuard],
    data: { roles: ['Admin', 'Support'] }
  },
  {
    path: 'admin/users',
    component: UserManagementComponent,
    canActivate: [authGuard, roleGuard],
    data: { roles: ['Admin'] }
  },
  { path: '**', redirectTo: 'dashboard' }
];
