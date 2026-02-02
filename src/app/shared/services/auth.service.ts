import { inject, Injectable } from "@angular/core";
import { environment } from "../../../env/env";
import { HttpClient } from "@angular/common/http";
import { AbstractControl, ValidationErrors, ValidatorFn } from "@angular/forms";
import {BehaviorSubject, tap} from 'rxjs';
import {Router} from '@angular/router';

@Injectable({
    providedIn: "root"
})

export class AuthService {
    private http = inject(HttpClient);
    private router = inject(Router)
    private apiUrl = environment.apiUrl + '/auth';
    private currentUser = new BehaviorSubject<any>(null);

    getCurrentUser() {
      return this.currentUser.value;
    }

    setCurrentUser(user: any) {
      this.currentUser.next(user);
    }

    passwordMatchValidator(passwordControl: string) : ValidatorFn {
        return (confirmPwdControl: AbstractControl): ValidationErrors | null => {
            const parent = confirmPwdControl.parent;
            if(!parent) return null;
            const password = parent.get(passwordControl)?.value;
            const confirmPassword = confirmPwdControl.value;
            return password === confirmPassword ? null : {passwordMismatch: true}
        }
    }

    signup(data: any) {
        return this.http.post(`${this.apiUrl}/signup`, data);
    }

    login(data: any) {
      return this.http.post(`${this.apiUrl}/login`, data).pipe(
        tap((data) => this.handleAuthSuccess(data))
      );
    }

    verifyEmail(token: string) {
        return this.http.get(`${this.apiUrl}/verify-email?token=${token}`)
    }

    handleAuthSuccess(data: any) {
      if(data?.result?.token) {
        localStorage.setItem('token', data.result.token);
      }
      this.setCurrentUser(data?.result);
    }

    getToken(): string | null {
      return localStorage.getItem('token');
    }

    isLoggedIn(): boolean {
      return !!this.getToken();
    }

    isAdmin() {
      const user = this.getCurrentUser();
      return user?.role === 'ADMIN';
    }

    redirectBaseOnRole() {
      const targetUrl = this.isAdmin() ? '/admin' : '/home';
      this.router.navigate([targetUrl]).then();
    }

    resendVerification(email: string) {
      return this.http.post(`${this.apiUrl}/resend-verification`, {email});
    }
}
