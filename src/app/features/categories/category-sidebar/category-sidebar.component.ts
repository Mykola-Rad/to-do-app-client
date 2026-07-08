import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
  input,
  output,
} from '@angular/core';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import {
  LucideLayoutList,
  LucidePlus,
  LucideTrash2,
  LucideCalendar,
  LucideClock,
  LucideX,
} from '@lucide/angular';
import { CategoryStore } from '../category.store';
import { TaskStore } from '../../tasks/task.store';
import { TaskFilterType } from '../../../core/api/models/task.models';
import { ConfirmDialogService } from '../../../shared/services/confirm-dialog.service';
import { NgClass } from '@angular/common';
import { SelectionModel } from '../../../core/utils/selection-model';

const DEFAULT_CATEGORY_COLOR = '#6C63D6';

@Component({
  selector: 'app-category-sidebar',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
    LucideLayoutList,
    LucidePlus,
    LucideTrash2,
    LucideCalendar,
    LucideClock,
    LucideX,
    NgClass,
  ],
  templateUrl: './category-sidebar.component.html',
})
export class CategorySidebarComponent {
  protected readonly categoryStore = inject(CategoryStore);
  protected readonly taskStore = inject(TaskStore);
  private readonly confirmDialog = inject(ConfirmDialogService);

  protected readonly taskSelection = new SelectionModel(this.taskStore.tasks);

  public readonly isOpen = input<boolean>(false);
  public readonly closeSidebar = output<void>();

  protected readonly TaskFilterType = TaskFilterType;
  protected readonly isCreating = signal(false);

  protected readonly form = new FormGroup({
    name: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.maxLength(50)],
    }),
    colorHex: new FormControl(DEFAULT_CATEGORY_COLOR, { nonNullable: true }),
  });

  protected toggleCategory(id: number): void {
    this.taskStore.setCategory(
      this.taskStore.selectedCategoryId() === id ? null : id,
    );
    this.closeSidebar.emit();
  }

  protected selectFilter(filter: TaskFilterType): void {
    this.taskStore.setFilter(filter);
    this.closeSidebar.emit();
  }

  protected startCreating(): void {
    this.isCreating.set(true);
  }

  protected cancelCreating(): void {
    this.isCreating.set(false);
    this.form.reset({ name: '', colorHex: DEFAULT_CATEGORY_COLOR });
  }

  protected submitCreate(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.categoryStore.createCategory(this.form.getRawValue());
    this.cancelCreating();
  }

  protected async deleteCategory(
    id: number,
    categoryName: string,
    event: Event,
  ): Promise<void> {
    event.stopPropagation();

    const confirmed = await this.confirmDialog.confirm({
      title: 'Delete category',
      message: `Delete "${categoryName}"? This action can not be undone.`,
      confirmLabel: 'Delete',
      destructive: true,
    });

    if (confirmed) {
      this.categoryStore.deleteCategory(id);
    }
  }

  protected deleteSelected(): void {
    if (this.taskSelection.selectedIds().length === 0) return;
    this.taskStore.deleteMultipleTasks(this.taskSelection.selectedIds());
    this.taskSelection.clear();
  }
}
