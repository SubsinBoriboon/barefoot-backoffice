export interface ApiResponse<T> {
  message: string;
  data: T;
  error?: string;
}

export interface ApiErrorResponse {
  error: string;
  status: number;
}
