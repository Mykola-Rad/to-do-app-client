import {
  ChangeDetectionStrategy,
  Component,
  HostListener,
  computed,
  effect,
  inject,
  input,
  signal,
} from '@angular/core';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import {
  LucideCalendar,
  LucideCheck,
  LucidePlus,
  LucideTrash2,
} from '@lucide/angular';
import { CategoryStore } from '../../categories/category.store';
import {
  TaskResponseDto,
  UpdateTaskDto,
} from '../../../core/api/models/task.models';
import {
  localDateTimeToIsoUtc,
  isoToLocalDateTimeLocal,
} from '../../../core/utils/date.util';
import { isTaskOverdue } from '../../../core/utils/task-status.util';
import { ConfirmDialogService } from '../../../shared/services/confirm-dialog.service';
import { TaskStore } from '../task.store';
import { CategorySelectComponent } from '../../../shared/components/category-select/category-select.component';

@Component({
  selector: 'app-task-detail-panel',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
    LucideCalendar,
    LucideTrash2,
    LucidePlus,
    LucideCheck,
    CategorySelectComponent,
  ],
  templateUrl: './task-detail-panel.component.html',
})
export class TaskDetailPanelComponent {
  protected readonly taskStore = inject(TaskStore);
  protected readonly categoryStore = inject(CategoryStore);
  private readonly confirmDialog = inject(ConfirmDialogService);

  task = input.required<TaskResponseDto>();

  protected readonly isOverdue = computed(() => isTaskOverdue(this.task()));
  protected readonly newStepTitle = signal('');

  protected readonly form = new FormGroup({
    title: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.maxLength(200)],
    }),
    description: new FormControl('', {
      nonNullable: true,
      validators: [Validators.maxLength(1000)],
    }),
    dueDate: new FormControl('', {
      nonNullable: true,
    }),
    categoryId: new FormControl<number | null>(null, {
      validators: [Validators.required],
    }),
  });

  private lastLoadedTaskId: number | null = null;

  constructor() {
    effect(() => {
      const task = this.task();
      if (task.id !== this.lastLoadedTaskId) {
        this.lastLoadedTaskId = task.id;
        this.newStepTitle.set('');
        this.form.reset(
          {
            title: task.title,
            description: task.description ?? '',
            dueDate: isoToLocalDateTimeLocal(task.dueDate),
            categoryId: task.category.id,
          },
          { emitEvent: false },
        );
      }
    });
  }

  @HostListener('document:keydown.escape')
  close(): void {
    this.taskStore.closeTaskDetail();
  }

  toggleComplete(): void {
    this.taskStore.toggleTask(this.task().id);
  }

  async deleteTask(): Promise<void> {
    const confirmed = await this.confirmDialog.confirm({
      title: 'Delete task',
      message: `Delete "${this.task().title}"? This cannot be undone.`,
      confirmLabel: 'Delete',
      destructive: true,
    });

    if (confirmed) {
      this.taskStore.deleteTask(this.task().id);
    }
  }

  toggleStep(stepId: number): void {
    this.taskStore.toggleStep(this.task().id, stepId);
  }

  removeStep(stepId: number): void {
    this.taskStore.removeStep(this.task().id, stepId);
  }

  updateNewStepTitle(event: Event): void {
    this.newStepTitle.set((event.target as HTMLInputElement).value);
  }

  addStep(): void {
    const title = this.newStepTitle().trim();
    if (!title) return;

    this.taskStore.addStep(this.task().id, { title });
    this.newStepTitle.set('');
  }

  saveChanges(): void {
    if (this.form.invalid) return;

    const value = this.form.getRawValue();

    const dto: UpdateTaskDto = {
      title: value.title.trim(),
      description: value.description.trim() || null,
      dueDate: value.dueDate ? localDateTimeToIsoUtc(value.dueDate) : null,
      categoryId: value.categoryId!,
    };

    this.taskStore.updateTask(this.task().id, dto);
  }
}
