import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import {FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators} from '@angular/forms';
import {ActivatedRoute, Router, RouterLink} from '@angular/router';
import { AuthService } from '../shared/services/auth.service';
import { NotificationService } from '../shared/services/noti.service';
import { finalize, Subject, takeUntil } from 'rxjs';
import { ErrorHandlerService } from '../shared/services/error-handler.service';
import {CommonModule, NgOptimizedImage} from "@angular/common";
import {PRIME_NG_IMPORTS} from '../shared/primeng.imports';

@Component({
  selector: 'app-signup',
  imports: [
    NgOptimizedImage,
    ReactiveFormsModule,
    FormsModule,
    CommonModule,
    RouterLink,
    ...PRIME_NG_IMPORTS
  ],
  templateUrl: './signup.html',
  styleUrl: './signup.scss',
})
export class Signup implements OnInit, OnDestroy {
  private route = inject(ActivatedRoute)
  private router = inject(Router);
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private notification = inject(NotificationService);
  private errorHandlerService = inject(ErrorHandlerService)

  signupForm!: FormGroup;
  loading = false;
  showPassword = false;
  showConfirmPassword = false;
  private destroy$ = new Subject<void>();

  ngOnInit(): void {
    if(this.authService.isLoggedIn()) {
      this.authService.redirectBaseOnRole()
    }
    this.signupForm = this.fb.group({
      fullName: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required, this.authService.passwordMatchValidator("password")]]
    })

    this.route.queryParams.subscribe(params => {
      if(params['email']) {
        this.signupForm.get('email')?.setValue(params['email'], {emitEvent: false});
      }
    })


  }

  onSignup() {
    if(this.signupForm.invalid) return;
    this.loading = true;
    const formValue = this.signupForm.value;
    const data = {
      email: formValue.email?.trim().toLowerCase(),
      fullName: formValue.fullName,
      password: formValue.password
    }

    this.authService.signup(data).pipe(
      takeUntil(this.destroy$),
      finalize(() => this.loading = false)
    ).subscribe({
      next: (response: any) => {
        if (response && response.result) {
          this.notification.success(response.result?.message || 'success');
          setTimeout(() => {
            this.router.navigate(['/login']).then();
          }, 2000)
        }
      },
      error: (err) => {
        this.errorHandlerService.handle(err, 'Registration failed. Please try again.')
      },
    })
  }


  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
