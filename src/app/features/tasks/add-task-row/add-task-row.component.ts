import {
  ChangeDetectionStrategy,
  Component,
  inject,
  input,
  signal,
  effect,
} from '@angular/core';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { LucideCalendar, LucidePlus } from '@lucide/angular';
import { CategoryDto } from '../../../core/api/models/category.models';
import { localDateTimeToIsoUtc } from '../../../core/utils/date.util';
import { TaskStore } from '../task.store';
import { CategorySelectComponent } from '../../../shared/components/category-select/category-select.component';
import { TaskFilterType } from '../../../core/api/models/task.models';

@Component({
  selector: 'app-add-task-row',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
    LucidePlus,
    LucideCalendar,
    CategorySelectComponent,
  ],
  templateUrl: './add-task-row.component.html',
})
export class AddTaskRowComponent {
  private readonly taskStore = inject(TaskStore);

  categories = input.required<CategoryDto[]>();
  currentFilter = input<TaskFilterType>(TaskFilterType.All);

  protected readonly isExpanded = signal(false);

  protected readonly form = new FormGroup({
    title: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.maxLength(200)],
    }),
    dueDate: new FormControl('', { nonNullable: true }),
    categoryId: new FormControl<number | null>(null, {
      validators: [Validators.required],
    }),
  });

  constructor() {
    effect(() => {
      const cats = this.categories();
      if (this.form.controls.categoryId.value === null && cats.length > 0) {
        this.form.controls.categoryId.setValue(cats[0].id);
      }
    });
  }

  expand(): void {
    if (!this.isExpanded()) {
      this.isExpanded.set(true);
    }
  }

  cancel(event: Event): void {
    event.stopPropagation();
    this.isExpanded.set(false);
    const currentCategory = this.form.controls.categoryId.value;
    this.form.reset({ title: '', dueDate: '', categoryId: currentCategory });
  }

  submit(): void {
    if (this.form.invalid || this.categories().length === 0) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();
    let isoDueDate: string | null = null;

    if (value.dueDate) {
      isoDueDate = localDateTimeToIsoUtc(value.dueDate);
    } else if (this.currentFilter() === TaskFilterType.Today) {
      const today = new Date();
      today.setHours(23, 59, 0, 0);
      const tzOffset = today.getTimezoneOffset() * 60000;
      const localISOTime = new Date(today.getTime() - tzOffset)
        .toISOString()
        .slice(0, 16);
      isoDueDate = localDateTimeToIsoUtc(localISOTime);
    }

    this.taskStore.createTask({
      title: value.title.trim(),
      dueDate: isoDueDate,
      categoryId: value.categoryId!,
    });

    this.form.reset({ title: '', dueDate: '', categoryId: value.categoryId });
    this.isExpanded.set(false);
  }
}
