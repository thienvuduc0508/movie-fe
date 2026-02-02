import { inject, Injectable } from "@angular/core";
import { NotificationService } from "./noti.service";

@Injectable({
    providedIn: "root"
})
export class ErrorHandlerService {
    private notification = inject(NotificationService);

    handle(error: any, fallback: string) {
        const msg = error.error?.message || fallback;
        this.notification.error(msg);
        console.log('api error', error);
    }
}
