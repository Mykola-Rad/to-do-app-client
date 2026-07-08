import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  inject,
  viewChild,
  effect,
} from '@angular/core';
import {
  LucideLoaderCircle,
  LucideSearch,
  LucideTrash2,
} from '@lucide/angular';
import { CategoryStore } from '../../categories/category.store';
import { AddTaskRowComponent } from '../add-task-row/add-task-row.component';
import { TaskItemComponent } from '../task-item/task-item.component';
import { TaskStore } from '../task.store';
import { ConfirmDialogService } from '../../../shared/services/confirm-dialog.service';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { SelectionModel } from '../../../core/utils/selection-model';

@Component({
  selector: 'app-task-list',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    TaskItemComponent,
    AddTaskRowComponent,
    ConfirmDialogComponent,
    LucideSearch,
    LucideLoaderCircle,
    LucideTrash2,
  ],
  templateUrl: './task-list.component.html',
})
export class TaskListComponent implements OnDestroy {
  protected readonly taskStore = inject(TaskStore);
  protected readonly categoryStore = inject(CategoryStore);
  private readonly confirmDialog = inject(ConfirmDialogService);

  protected readonly selection = new SelectionModel(this.taskStore.tasks);

  private readonly scrollAnchor =
    viewChild<ElementRef<HTMLElement>>('scrollAnchor');
  private observer: IntersectionObserver | null = null;

  constructor() {
    effect(() => {
      const anchor = this.scrollAnchor()?.nativeElement;
      if (anchor) {
        this.setupIntersectionObserver(anchor);
      }
    });
  }

  ngOnDestroy(): void {
    this.disconnectObserver();
  }

  onSearchInput(event: Event): void {
    this.taskStore.search((event.target as HTMLInputElement).value);
  }

  protected async confirmBulkDelete(): Promise<void> {
    const idsToDelete = this.selection.selectedIds();
    const count = idsToDelete.length;
    if (count === 0) return;

    const confirmed = await this.confirmDialog.confirm({
      title: 'Delete multiple tasks',
      message: `Are you sure you want to delete ${count} selected tasks? This action cannot be undone.`,
      confirmLabel: 'Delete All',
      destructive: true,
    });

    if (confirmed) {
      this.taskStore.deleteMultipleTasks(idsToDelete);
      this.selection.clear();
    }
  }

  private setupIntersectionObserver(element: HTMLElement): void {
    this.disconnectObserver();

    this.observer = new IntersectionObserver(
      ([entry]) => {
        if (
          entry.isIntersecting &&
          !this.taskStore.isLoading() &&
          this.taskStore.hasMore()
        ) {
          this.taskStore.loadNextPage();
        }
      },
      { root: null, rootMargin: '400px', threshold: 0.01 },
    );
    this.observer.observe(element);
  }

  private disconnectObserver(): void {
    if (this.observer) {
      this.observer.disconnect();
      this.observer = null;
    }
  }
}
