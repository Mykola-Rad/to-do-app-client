export interface PagedResponseDto<T> {
  items: T[];
  totalCount: number;
  pageNumber: number;
  pageSize: number;
}
