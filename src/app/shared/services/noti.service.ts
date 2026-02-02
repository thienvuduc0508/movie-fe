import { inject, Injectable } from "@angular/core";
import { MessageService } from "primeng/api";

@Injectable({
    providedIn: "root"
})

export class NotificationService {

    private messageService = inject(MessageService);

    success(message: string, duration = 4000) {
        this.messageService.add({
            severity: "success",
            summary: "Success",
            detail: message,
            life: duration
        })
    }

    error(message: string, duration = 4000) {
        this.messageService.add({
            severity: "error",
            summary: "Error",
            detail: message,
            life: duration
        })
    }
}
