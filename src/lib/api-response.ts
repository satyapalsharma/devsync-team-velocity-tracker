// API response helpers for route handlers

import { NextResponse } from "next/server";
import { AppError } from "@/lib/errors";
import { PaginationMeta, createPaginationMeta } from "@/lib/pagination";
import { ApiResponse, PaginatedApiResponse } from "@/types/api";

function jsonResponse<T>(data: T, status: number = 200): NextResponse<ApiResponse<T>> {
  return NextResponse.json(
    { success: true, data } as ApiResponse<T>,
    { status }
  );
}

export function successResponse<T>(data: T, status: number = 200): NextResponse<ApiResponse<T>> {
  return jsonResponse(data, status);
}

export function errorResponse(
  error: Error | AppError,
  status?: number
): NextResponse<ApiResponse<never>> {
  const statusCode = status || (error instanceof AppError ? error.statusCode : 500);
  const message = error.message || "Internal server error";

  return NextResponse.json(
    {
      success: false,
      error: {
        code: error.name,
        message,
      },
    } as ApiResponse<never>,
    { status: statusCode }
  );
}

export function paginatedResponse<T>(
  data: T[],
  total: number,
  page: number,
  limit: number
): NextResponse<PaginatedApiResponse<T[]>> {
  const meta: PaginationMeta = createPaginationMeta(total, page, limit);

  return NextResponse.json(
    {
      success: true,
      data,
      pagination: meta,
    } as PaginatedApiResponse<T[]>,
    { status: 200 }
  );
}
