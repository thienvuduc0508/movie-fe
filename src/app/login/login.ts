import {Component, inject, OnDestroy, OnInit, signal} from '@angular/core';
import {FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators} from '@angular/forms';
import {CommonModule, NgOptimizedImage} from '@angular/common';
import {Router, RouterLink} from '@angular/router';
import {finalize, Subject, takeUntil} from 'rxjs';
import {AuthService} from '../shared/services/auth.service';
import {NotificationService} from '../shared/services/noti.service';
import {ErrorHandlerService} from '../shared/services/error-handler.service';
import {PRIME_NG_IMPORTS} from '../shared/primeng.imports';

@Component({
  selector: 'app-login',
  imports: [
    ...PRIME_NG_IMPORTS,
    NgOptimizedImage,
    ReactiveFormsModule,
    CommonModule,
    RouterLink
  ],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login implements OnInit, OnDestroy {

  private destroy$: Subject<void> = new Subject<void>();
  loginForm!: FormGroup;
  loading = signal<boolean>(false);
  showPassword = false;
  showResendLink = false;

  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private notification = inject(NotificationService);
  private router = inject(Router);
  private errorHandlerService = inject(ErrorHandlerService);

  ngOnInit(): void {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
    });

    if (this.authService.isLoggedIn()) {
      this.authService.redirectBaseOnRole();
    }
  }

  onLogin() {
    if (this.loginForm.invalid) return;
    this.loading.set(true);
    const formValue = this.loginForm.value;
    const data = {
      email: formValue.email?.trim().toLowerCase(),
      password: formValue.password
    }
    this.authService.login(data).pipe(
      takeUntil(this.destroy$),
      finalize(() => this.loading.set(false))
    ).subscribe({
      next: (response: any) => {
        if (response && response.result) {
          this.authService.redirectBaseOnRole();
        }
      },
      error: (err) => {
        this.showResendLink = err.error?.code == 1021;
        this.errorHandlerService.handle(err, 'Registration failed. Please try again.')
      },
    })
  }

  resendVerification() {
    if(this.loginForm.get('email')?.invalid) {
      return this.notification.error('Please enter a valid email');
    }
    this.showResendLink = false;
    this.loading.set(true);
    this.authService.resendVerification(this.loginForm.value.email).pipe(
      takeUntil(this.destroy$),
      finalize(() => this.loading.set(false))
    ).subscribe({
      next: (response: any) => {
        if (response && response.result) {
          this.notification.success(response.result.message || 'Verification email sent, please check your email.');
        }
      },
      error: (err) => {
        this.errorHandlerService.handle(err, 'Failed to send verification email. Please try again.')
      }
    })
  }

  forgotPassword() {
    this.router.navigate(['/forgot-password']).then();
  }


  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }


}
