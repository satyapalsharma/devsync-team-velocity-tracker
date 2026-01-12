import { describe, it, expect } from "vitest";
import {
  AppError,
  BadRequestError,
  UnauthorizedError,
  ForbiddenError,
  NotFoundError,
  ConflictError,
  ValidationError,
  InternalServerError,
} from "@/lib/errors";

describe("Error Classes", () => {
  it("AppError should have default status code 500", () => {
    const error = new AppError("Something went wrong");
    expect(error.message).toBe("Something went wrong");
    expect(error.statusCode).toBe(500);
    expect(error.isOperational).toBe(true);
  });

  it("BadRequestError should have status code 400", () => {
    const error = new BadRequestError("Invalid input");
    expect(error.statusCode).toBe(400);
    expect(error.message).toBe("Invalid input");
  });

  it("UnauthorizedError should have status code 401", () => {
    const error = new UnauthorizedError();
    expect(error.statusCode).toBe(401);
    expect(error.message).toBe("Unauthorized");
  });

  it("ForbiddenError should have status code 403", () => {
    const error = new ForbiddenError();
    expect(error.statusCode).toBe(403);
  });

  it("NotFoundError should have status code 404", () => {
    const error = new NotFoundError("Team not found");
    expect(error.statusCode).toBe(404);
    expect(error.message).toBe("Team not found");
  });

  it("ConflictError should have status code 409", () => {
    const error = new ConflictError("Email already exists");
    expect(error.statusCode).toBe(409);
  });

  it("ValidationError should have status code 422", () => {
    const error = new ValidationError("Invalid payload");
    expect(error.statusCode).toBe(422);
  });

  it("InternalServerError should have status code 500 and not be operational", () => {
    const error = new InternalServerError();
    expect(error.statusCode).toBe(500);
    expect(error.isOperational).toBe(false);
  });
});
