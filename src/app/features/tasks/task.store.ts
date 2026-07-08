import { Injectable, computed, inject, signal } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import { debounceTime, distinctUntilChanged, skip } from 'rxjs';
import { TaskApiService } from '../../core/api/services/task-api.service';
import {
  AddStepDto,
  CreateTaskDto,
  TaskResponseDto,
  UpdateTaskDto,
  TaskFilterType,
} from '../../core/api/models/task.models';
import { extractErrorMessage } from '../../core/utils/http-error.util';
import { NotificationService } from '../../shared/services/notification.service';

interface TaskState {
  tasks: TaskResponseDto[];
  totalCount: number;
  pageNumber: number;
  pageSize: number;
  selectedCategoryId: number | null;
  searchTerm: string;
  selectedTaskId: number | null;
  filter: TaskFilterType;
  isLoading: boolean;
}

const DEFAULT_PAGE_SIZE = 10;
const SEARCH_DEBOUNCE_MS = 350;

@Injectable({ providedIn: 'root' })
export class TaskStore {
  private readonly taskApi = inject(TaskApiService);
  private readonly notifications = inject(NotificationService);

  private readonly initialState: TaskState = {
    tasks: [],
    totalCount: 0,
    pageNumber: 1,
    pageSize: DEFAULT_PAGE_SIZE,
    selectedCategoryId: null,
    searchTerm: '',
    selectedTaskId: null,
    filter: TaskFilterType.All,
    isLoading: false,
  };

  private readonly state = signal<TaskState>({ ...this.initialState });

  readonly tasks = computed(() => {
    return [...this.state().tasks].sort((a, b) => {
      if (a.isCompleted !== b.isCompleted) return a.isCompleted ? 1 : -1;
      if (!a.dueDate && b.dueDate) return 1;
      if (a.dueDate && !b.dueDate) return -1;
      if (a.dueDate && b.dueDate)
        return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  });

  readonly totalCount = computed(() => this.state().totalCount);
  readonly pageNumber = computed(() => this.state().pageNumber);
  readonly isLoading = computed(() => this.state().isLoading);
  readonly selectedCategoryId = computed(() => this.state().selectedCategoryId);
  readonly searchTerm = computed(() => this.state().searchTerm);
  readonly filter = computed(() => this.state().filter);
  readonly hasMore = computed(
    () => this.state().tasks.length < this.state().totalCount,
  );

  readonly selectedTask = computed(
    () =>
      this.state().tasks.find((t) => t.id === this.state().selectedTaskId) ??
      null,
  );

  constructor() {
    const searchTerm$ = toObservable(computed(() => this.state().searchTerm));

    searchTerm$
      .pipe(debounceTime(SEARCH_DEBOUNCE_MS), distinctUntilChanged(), skip(1))
      .subscribe(() => {
        this.state.update((s) => ({ ...s, pageNumber: 1 }));
        this.loadTasks(false);
      });
  }

  public search(term: string): void {
    this.state.update((s) => ({ ...s, searchTerm: term.trim() }));
  }

  public setCategory(categoryId: number | null): void {
    if (this.state().selectedCategoryId === categoryId) return;
    this.state.update((s) => ({
      ...s,
      selectedCategoryId: categoryId,
      pageNumber: 1,
    }));
    this.loadTasks(false);
  }

  public setFilter(filter: TaskFilterType): void {
    if (this.state().filter === filter) return;
    this.state.update((s) => ({ ...s, filter, pageNumber: 1 }));
    this.loadTasks(false);
  }

  public loadNextPage(): void {
    if (this.isLoading() || !this.hasMore()) return;
    this.state.update((s) => ({ ...s, pageNumber: s.pageNumber + 1 }));
    this.loadTasks(true);
  }

  public loadTasks(append: boolean = false): void {
    const { selectedCategoryId, searchTerm, filter, pageNumber, pageSize } =
      this.state();
    this.state.update((s) => ({ ...s, isLoading: true }));

    this.taskApi
      .getPaged(
        selectedCategoryId,
        searchTerm || null,
        filter,
        pageNumber,
        pageSize,
      )
      .subscribe({
        next: (page) =>
          this.state.update((s) => ({
            ...s,
            tasks: append
              ? [
                  ...s.tasks,
                  ...page.items.filter(
                    (item) => !s.tasks.some((t) => t.id === item.id),
                  ),
                ]
              : page.items,
            totalCount: page.totalCount,
            isLoading: false,
          })),
        error: (error) => {
          this.state.update((s) => ({ ...s, isLoading: false }));
          this.notifications.error(
            extractErrorMessage(error, 'Could not load tasks.'),
          );
        },
      });
  }

  public createTask(dto: CreateTaskDto): void {
    this.taskApi.create(dto).subscribe({
      next: (createdTask) =>
        this.state.update((s) => ({
          ...s,
          tasks: [createdTask, ...s.tasks],
          totalCount: s.totalCount + 1,
        })),
      error: (error) =>
        this.notifications.error(
          extractErrorMessage(error, 'Could not create the task.'),
        ),
    });
  }

  public updateTask(id: number, dto: UpdateTaskDto): void {
    this.taskApi.update(id, dto).subscribe({
      next: (updated) => {
        this.state.update((s) => ({
          ...s,
          tasks: s.tasks.map((t) => (t.id === id ? updated : t)),
        }));
      },
      error: (error) =>
        this.notifications.error(
          extractErrorMessage(error, 'Could not save the task.'),
        ),
    });
  }

  public deleteTask(id: number): void {
    const previousState = this.state();

    this.state.update((s) => ({
      ...s,
      tasks: s.tasks.filter((t) => t.id !== id),
      totalCount: s.totalCount - 1,
      selectedTaskId: s.selectedTaskId === id ? null : s.selectedTaskId,
    }));

    this.taskApi.delete(id).subscribe({
      error: (error) => {
        this.state.set(previousState);
        this.notifications.error(
          extractErrorMessage(error, 'Could not delete the task.'),
        );
      },
    });
  }

  public deleteMultipleTasks(ids: number[]): void {
    const previousState = this.state();

    this.state.update((s) => ({
      ...s,
      tasks: s.tasks.filter((t) => !ids.includes(t.id)),
      totalCount: s.totalCount - ids.length,
      selectedTaskId:
        s.selectedTaskId && ids.includes(s.selectedTaskId)
          ? null
          : s.selectedTaskId,
    }));

    this.taskApi.deleteMultiple({ ids }).subscribe({
      next: () =>
        this.notifications.success(`Successfully deleted ${ids.length} tasks.`),
      error: (error) => {
        this.state.set(previousState);
        this.notifications.error(
          extractErrorMessage(error, 'Could not delete selected tasks.'),
        );
      },
    });
  }

  public toggleTask(id: number): void {
    const task = this.state().tasks.find((t) => t.id === id);
    if (!task) return;

    this.updateTaskInState(id, (t) => ({ ...t, isCompleted: !t.isCompleted }));

    this.taskApi.toggleTask(id).subscribe({
      error: (error) => {
        this.updateTaskInState(id, (t) => ({
          ...t,
          isCompleted: task.isCompleted,
        }));
        this.notifications.error(
          extractErrorMessage(error, 'Could not update task status.'),
        );
      },
    });
  }

  public addStep(taskId: number, dto: AddStepDto): void {
    this.taskApi.addStep(taskId, dto).subscribe({
      next: (step) =>
        this.updateTaskInState(taskId, (task) => ({
          ...task,
          steps: [...task.steps, step],
        })),
      error: (error) =>
        this.notifications.error(
          extractErrorMessage(error, 'Could not add the step.'),
        ),
    });
  }

  public removeStep(taskId: number, stepId: number): void {
    this.taskApi.removeStep(taskId, stepId).subscribe({
      next: () =>
        this.updateTaskInState(taskId, (task) => ({
          ...task,
          steps: task.steps.filter((s) => s.id !== stepId),
        })),
      error: (error) =>
        this.notifications.error(
          extractErrorMessage(error, 'Could not remove the step.'),
        ),
    });
  }

  public toggleStep(taskId: number, stepId: number): void {
    const task = this.state().tasks.find((t) => t.id === taskId);
    const step = task?.steps.find((s) => s.id === stepId);
    if (!step) return;

    this.updateStepCompletion(taskId, stepId, !step.isCompleted);

    this.taskApi.toggleStep(taskId, stepId).subscribe({
      error: (error) => {
        this.updateStepCompletion(taskId, stepId, step.isCompleted);
        this.notifications.error(
          extractErrorMessage(error, 'Could not update step.'),
        );
      },
    });
  }

  public openTaskDetail(id: number): void {
    this.state.update((s) => ({ ...s, selectedTaskId: id }));
  }

  public closeTaskDetail(): void {
    this.state.update((s) => ({ ...s, selectedTaskId: null }));
  }

  public reset(): void {
    this.state.set({ ...this.initialState });
  }

  private updateTaskInState(
    id: number,
    updater: (task: TaskResponseDto) => TaskResponseDto,
  ): void {
    this.state.update((s) => ({
      ...s,
      tasks: s.tasks.map((t) => (t.id === id ? updater(t) : t)),
    }));
  }

  private updateStepCompletion(
    taskId: number,
    stepId: number,
    isCompleted: boolean,
  ): void {
    this.updateTaskInState(taskId, (task) => ({
      ...task,
      steps: task.steps.map((s) =>
        s.id === stepId ? { ...s, isCompleted } : s,
      ),
    }));
  }
}
