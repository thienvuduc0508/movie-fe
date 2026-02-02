import {ChangeDetectorRef, Component, inject, OnInit, signal} from '@angular/core';
import {ActivatedRoute, RouterLink} from '@angular/router';
import {AuthService} from '../shared/services/auth.service';
import {catchError, filter, finalize, of, switchMap, take} from 'rxjs';
import {NgOptimizedImage} from '@angular/common';
import {ProgressBarModule} from 'primeng/progressbar';
import {CardModule} from 'primeng/card';
import {Button} from 'primeng/button'
import { NgZone } from '@angular/core';

@Component({
  selector: 'app-verify-email',
  imports: [
    NgOptimizedImage,
    ProgressBarModule,
    CardModule,
    RouterLink,
    Button
  ],
  templateUrl: './verify-email.html',
  styleUrl: './verify-email.scss',
})
export class VerifyEmail implements OnInit {
  loading = signal<boolean>(false);
  success = signal<boolean>(false);
  message = signal<string>('');

  private route = inject(ActivatedRoute);
  private authService = inject(AuthService);
  private cdr = inject(ChangeDetectorRef);

  ngOnInit(): void {
    const token = this.route.snapshot.queryParamMap.get('token');
    if(token){
      this.loading.set(true);
      this.authService.verifyEmail(token).pipe(
        finalize(() => this.loading.set(false))
      ).subscribe({
        next: (response: any) => {
          this.success.set(true);
          this.message.set(response?.result?.message || 'Email verified successfully! You can now login');
        },
        error: (error: any) => {
          this.success.set(false);
          console.log(error);
          this.message.set(error?.error?.message || 'Verification failed. The link may have expired or is invalid');
        },
      })
    }
  }

}
