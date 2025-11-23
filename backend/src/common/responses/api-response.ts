export interface ApiResponse<T> {
  success: boolean;
  data: T;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  meta: {
    total: number;
    limit: number;
    offset: number;
  };
}

export const buildResponse = <T>(data: T): ApiResponse<T> => ({
  success: true,
  data,
});
