import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { AssetsComponent } from './features/assets/assets.component';
import { LoginComponent } from './features/login/login.component';
import { PurseImportComponent } from './features/purse/purse-import.component';
import { PurseImportsComponent } from './features/purse/purse-imports.component';
import { LeaderboardComponent } from './features/reports/leaderboard.component';
import { ShellComponent } from './features/shell/shell.component';
import { TradesComponent } from './features/trades/trades.component';
import { UserCreateComponent } from './features/users/user-create.component';
import { UserDetailComponent } from './features/users/user-detail.component';
import { UserListComponent } from './features/users/user-list.component';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  {
    path: '',
    component: ShellComponent,
    canActivate: [authGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'users' },
      { path: 'users', component: UserListComponent },
      { path: 'users/new', component: UserCreateComponent },
      { path: 'users/:userId', component: UserDetailComponent },
      { path: 'purse/import', component: PurseImportComponent },
      { path: 'purse/imports', component: PurseImportsComponent },
      { path: 'trades', component: TradesComponent },
      { path: 'assets', component: AssetsComponent },
      { path: 'leaderboard', component: LeaderboardComponent },
      { path: 'purse/users', redirectTo: 'users', pathMatch: 'full' },
      { path: 'purse/users/:userId', redirectTo: 'users/:userId' },
      { path: 'purse/lookup', redirectTo: 'users', pathMatch: 'full' },
    ],
  },
  { path: '**', redirectTo: '' },
];
