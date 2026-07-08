import { CategoryDto } from './category.models';

export interface TaskStepResponseDto {
  id: number;
  title: string;
  isCompleted: boolean;
}

export interface AddStepDto {
  title: string;
}

export interface CreateTaskDto {
  title: string;
  dueDate: string | null;
  categoryId: number;
}

export interface UpdateTaskDto {
  title: string;
  description: string | null;
  dueDate: string | null;
  categoryId: number;
}

export interface TaskResponseDto {
  id: number;
  title: string;
  description: string | null;
  isCompleted: boolean;
  createdAt: string;
  dueDate: string | null;
  category: CategoryDto;
  steps: TaskStepResponseDto[];
}

export interface DeleteTasksDto {
  ids: number[];
}

export enum TaskFilterType {
  All = 0,
  Planned = 1,
  Today = 2,
}
