import { DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  output,
} from '@angular/core';
import { LucideCheck } from '@lucide/angular';
import { TaskResponseDto } from '../../../core/api/models/task.models';
import { isTaskOverdue } from '../../../core/utils/task-status.util';
import { TaskStore } from '../task.store';

@Component({
  selector: 'app-task-item',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DatePipe, LucideCheck],
  templateUrl: './task-item.component.html',
})
export class TaskItemComponent {
  private readonly taskStore = inject(TaskStore);

  task = input.required<TaskResponseDto>();
  isSelected = input<boolean>(false);

  toggleSelect = output<void>();

  protected readonly isOverdue = computed(() => isTaskOverdue(this.task()));
  protected readonly completedStepsCount = computed(
    () => this.task().steps.filter((s) => s.isCompleted).length,
  );

  protected readonly localDueDate = computed(() => {
    const dateStr = this.task().dueDate;
    if (!dateStr) return null;

    const utcNormalized = dateStr.endsWith('Z') ? dateStr : `${dateStr}Z`;
    return new Date(utcNormalized);
  });

  onCheckboxClick(event: Event): void {
    event.stopPropagation();
    this.toggleSelect.emit();
  }

  toggleComplete(event: Event): void {
    event.stopPropagation();
    this.taskStore.toggleTask(this.task().id);
  }

  openDetail(): void {
    this.taskStore.openTaskDetail(this.task().id);
  }
}
