import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css'],
})
export class LoginComponent {
  username  = '';
  password  = '';
  loading   = signal(false);
  error     = signal('');
  showPass  = signal(false);

  constructor(
    private auth:   AuthService,
    private router: Router,
    private route:  ActivatedRoute,
  ) {}

  async submit(): Promise<void> {
    if (!this.username || !this.password) {
      this.error.set('Enter username and password.');
      return;
    }
    this.loading.set(true);
    this.error.set('');
    try {
      await this.auth.login(this.username, this.password);
      const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl') ?? '/dashboard';
      this.router.navigateByUrl(returnUrl);
    } catch (e: any) {
      const status = e?.status;
      if (status === 401) this.error.set('Invalid credentials.');
      else if (status === 0)  this.error.set('Cannot reach authentication server.');
      else this.error.set(`Authentication failed (${status ?? 'unknown error'}).`);
    } finally {
      this.loading.set(false);
    }
  }
}
