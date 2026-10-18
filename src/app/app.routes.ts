import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { LoginComponent } from './features/login/login.component';
import { PurseImportComponent } from './features/purse/purse-import.component';
import { UserListComponent } from './features/purse/user-list.component';
import { UserPurseDetailComponent } from './features/purse/user-purse-detail.component';
import { ShellComponent } from './features/shell/shell.component';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  {
    path: '',
    component: ShellComponent,
    canActivate: [authGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'purse/users' },
      { path: 'purse/import', component: PurseImportComponent },
      { path: 'purse/users', component: UserListComponent },
      { path: 'purse/users/:userId', component: UserPurseDetailComponent },
      { path: 'purse/lookup', redirectTo: 'purse/users', pathMatch: 'full' },
    ],
  },
  { path: '**', redirectTo: '' },
];
