import { expect, test, describe } from "bun:test";
import { isError, createError } from "./error-helpers";

describe("isError", () => {
  test("should return true for a valid error object", () => {
    const error = createError({
      errorCode: "TEST_CODE",
      errorTitle: "Test Title",
      errorMessage: "Test Message",
    });
    expect(isError(error)).toBe(true);
  });

  test("should return true for an object with error: true", () => {
    expect(isError({ error: true })).toBe(true);
  });

  test("should return false for an object with error: false", () => {
    expect(isError({ error: false })).toBe(false);
  });

  test("should return false for an object without error property", () => {
    expect(isError({ foo: "bar" })).toBe(false);
  });

  test("should return false for null", () => {
    expect(isError(null)).toBe(false);
  });

  test("should return false for undefined", () => {
    expect(isError(undefined)).toBe(false);
  });

  test("should return false for a string", () => {
    expect(isError("error")).toBe(false);
  });

  test("should return false for a number", () => {
    expect(isError(123)).toBe(false);
  });

  test("should return false for a boolean", () => {
    expect(isError(true)).toBe(false);
  });
});
