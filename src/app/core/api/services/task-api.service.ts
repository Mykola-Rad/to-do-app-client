import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_BASE_URL } from '../../tokens/api.token';
import { PagedResponseDto } from '../models/paged-response.models';
import { TaskFilterType } from '../models/task.models';
import {
  AddStepDto,
  CreateTaskDto,
  DeleteTasksDto,
  TaskResponseDto,
  TaskStepResponseDto,
  UpdateTaskDto,
} from '../models/task.models';

@Injectable({ providedIn: 'root' })
export class TaskApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = inject(API_BASE_URL);

  getById(id: number): Observable<TaskResponseDto> {
    return this.http.get<TaskResponseDto>(`${this.baseUrl}/api/Tasks/${id}`);
  }

  getPaged(
    categoryId: number | null,
    searchTerm: string | null,
    filter: TaskFilterType,
    pageNumber: number,
    pageSize: number,
  ): Observable<PagedResponseDto<TaskResponseDto>> {
    const paramsObj: Record<string, string> = {
      pageNumber: pageNumber.toString(),
      pageSize: pageSize.toString(),
      filter: filter.toString(),
    };

    if (categoryId !== null) paramsObj['categoryId'] = categoryId.toString();
    if (searchTerm) paramsObj['searchTerm'] = searchTerm;

    const params = new HttpParams({ fromObject: paramsObj });

    return this.http.get<PagedResponseDto<TaskResponseDto>>(
      `${this.baseUrl}/api/Tasks/paged`,
      { params },
    );
  }

  create(dto: CreateTaskDto): Observable<TaskResponseDto> {
    return this.http.post<TaskResponseDto>(`${this.baseUrl}/api/Tasks`, dto);
  }

  update(id: number, dto: UpdateTaskDto): Observable<TaskResponseDto> {
    return this.http.put<TaskResponseDto>(
      `${this.baseUrl}/api/Tasks/${id}`,
      dto,
    );
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/api/Tasks/${id}`);
  }

  toggleTask(id: number): Observable<void> {
    return this.http.patch<void>(`${this.baseUrl}/api/Tasks/${id}/toggle`, {});
  }

  addStep(taskId: number, dto: AddStepDto): Observable<TaskStepResponseDto> {
    return this.http.post<TaskStepResponseDto>(
      `${this.baseUrl}/api/Tasks/${taskId}/steps`,
      dto,
    );
  }

  removeStep(taskId: number, stepId: number): Observable<void> {
    return this.http.delete<void>(
      `${this.baseUrl}/api/Tasks/${taskId}/steps/${stepId}`,
    );
  }

  toggleStep(taskId: number, stepId: number): Observable<void> {
    return this.http.patch<void>(
      `${this.baseUrl}/api/Tasks/${taskId}/steps/${stepId}/toggle`,
      {},
    );
  }

  public deleteMultiple(dto: DeleteTasksDto): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/api/Tasks/bulk-delete`, dto);
  }
}
