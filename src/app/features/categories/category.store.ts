import { Injectable, computed, inject, signal } from '@angular/core';
import { CategoryApiService } from '../../core/api/services/category-api.service';
import {
  CategoryDto,
  CreateCategoryDto,
} from '../../core/api/models/category.models';
import { extractErrorMessage } from '../../core/utils/http-error.util';
import { NotificationService } from '../../shared/services/notification.service';
import { Subject } from 'rxjs';

interface CategoryState {
  categories: CategoryDto[];
  isLoading: boolean;
}

@Injectable({ providedIn: 'root' })
export class CategoryStore {
  private readonly categoryApi = inject(CategoryApiService);
  private readonly notifications = inject(NotificationService);

  private readonly state = signal<CategoryState>({
    categories: [],
    isLoading: false,
  });

  readonly categories = computed(() => this.state().categories);
  readonly isLoading = computed(() => this.state().isLoading);

  public readonly categoryDeleted$ = new Subject<number>();

  loadCategories(): void {
    this.state.update((s) => ({ ...s, isLoading: true }));
    this.categoryApi.getAll().subscribe({
      next: (categories) =>
        this.state.update((s) => ({ ...s, categories, isLoading: false })),
      error: (error) => {
        this.state.update((s) => ({ ...s, isLoading: false }));
        this.notifications.error(
          extractErrorMessage(error, 'Could not load categories.'),
        );
      },
    });
  }

  createCategory(dto: CreateCategoryDto): void {
    this.categoryApi.create(dto).subscribe({
      next: (category) =>
        this.state.update((s) => ({
          ...s,
          categories: [...s.categories, category],
        })),
      error: (error) =>
        this.notifications.error(
          extractErrorMessage(error, 'Could not create the category.'),
        ),
    });
  }

  deleteCategory(id: number): void {
    this.categoryApi.delete(id).subscribe({
      next: () => {
        this.state.update((s) => ({
          ...s,
          categories: s.categories.filter((c) => c.id !== id),
        }));
        this.categoryDeleted$.next(id);
      },
      error: (error) =>
        this.notifications.error(
          extractErrorMessage(error, 'Could not delete the category.'),
        ),
    });
  }
}
