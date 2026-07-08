import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import {
  LucideCircleCheck,
  LucideInfo,
  LucideTriangleAlert,
  LucideX,
} from '@lucide/angular';
import { NotificationService } from '../../services/notification.service';

@Component({
  selector: 'app-toast-container',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [LucideCircleCheck, LucideInfo, LucideTriangleAlert, LucideX],
  templateUrl: './toast.component.html',
})
export class ToastComponent {
  protected readonly notificationService = inject(NotificationService);

  protected readonly variantStyles: Record<string, string> = {
    error: 'border-red-200 bg-red-50 text-red-700',
    success: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    info: 'border-zinc-200 bg-white text-zinc-700',
  };
}
