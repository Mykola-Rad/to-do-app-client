import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  DestroyRef,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { LucideListChecks, LucideLogOut, LucideMenu } from '@lucide/angular';
import { AuthService } from '../../../core/auth/auth.service';
import { CategorySidebarComponent } from '../../categories/category-sidebar/category-sidebar.component';
import { CategoryStore } from '../../categories/category.store';
import { TaskDetailPanelComponent } from '../task-detail-panel/task-detail-panel.component';
import { TaskListComponent } from '../task-list/task-list.component';
import { TaskStore } from '../task.store';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CategorySidebarComponent,
    TaskListComponent,
    TaskDetailPanelComponent,
    LucideListChecks,
    LucideLogOut,
    LucideMenu,
  ],
  templateUrl: './dashboard.component.html',
})
export class DashboardComponent implements OnInit {
  protected readonly authService = inject(AuthService);
  protected readonly taskStore = inject(TaskStore);
  private readonly categoryStore = inject(CategoryStore);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly isSidebarOpen = signal(false);

  constructor() {
    this.categoryStore.categoryDeleted$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((deletedCategoryId) => {
        if (this.taskStore.selectedCategoryId() === deletedCategoryId) {
          this.taskStore.setCategory(null);
        }
      });
  }

  ngOnInit(): void {
    this.taskStore.reset();

    this.categoryStore.loadCategories();
    this.taskStore.loadTasks(false);
  }
}
