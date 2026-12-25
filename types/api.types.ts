export interface ApiErrorResponse {
  code?: number;
  message?: string;
}

export interface ApiSuccessResponse<T> {
  data: T;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}
