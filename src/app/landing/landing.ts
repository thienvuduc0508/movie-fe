import {Component, inject, signal} from '@angular/core';
import {ToolbarModule} from 'primeng/toolbar';
import {ButtonModule} from 'primeng/button';
import {FloatLabelModule} from 'primeng/floatlabel';
import {FormsModule} from '@angular/forms';
import {InputTextModule} from 'primeng/inputtext';
import {MessageService} from 'primeng/api';
import {MessageModule} from 'primeng/message';
import {Router} from '@angular/router';
import {NgOptimizedImage} from '@angular/common';
import {IconFieldModule} from 'primeng/iconfield';
import {InputIconModule} from 'primeng/inputicon';

@Component({
  selector: 'app-landing',
  imports: [ToolbarModule, ButtonModule, FloatLabelModule, FormsModule,
    InputTextModule, MessageModule, NgOptimizedImage, IconFieldModule, InputIconModule],
  templateUrl: './landing.html',
  styleUrl: './landing.scss',
})
export class LandingComponent {
  router = inject(Router);

  email = '';

  getStarted(form: any) {
    if (form.invalid) return;
    this.router.navigate(["/signup"], {
      queryParams: {
        email: this.email
      }
    })
  }
}
