import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { RegisterUserRequest } from '../../core/models/user.model';
import { PtSelectComponent } from '../../core/components/pt-select.component';
import { USER_STATUS_FORM_OPTIONS } from '../../core/components/pt-select-options';
import { UserService } from '../../core/services/user.service';

@Component({
  selector: 'app-user-create',
  standalone: true,
  imports: [FormsModule, RouterLink, PtSelectComponent],
  templateUrl: './user-create.component.html',
  styleUrl: './user-create.component.scss',
})
export class UserCreateComponent {
  private readonly usersApi = inject(UserService);
  private readonly router = inject(Router);

  model: RegisterUserRequest = {
    username: '',
    password: '',
    firstName: '',
    lastName: '',
    dateOfBirth: '1990-01-01',
    contactNumber: '',
    email: '',
    status: 'active',
  };

  readonly statusOptions = USER_STATUS_FORM_OPTIONS;

  loading = signal(false);
  errorMessage = signal<string | null>(null);

  submit(): void {
    this.loading.set(true);
    this.errorMessage.set(null);
    this.usersApi.register(this.model).subscribe({
      next: (user) => {
        this.loading.set(false);
        void this.router.navigate(['/users', user.userId]);
      },
      error: (err) => {
        this.loading.set(false);
        const msg = err.error?.message ?? 'Could not create user.';
        this.errorMessage.set(msg);
      },
    });
  }

}
