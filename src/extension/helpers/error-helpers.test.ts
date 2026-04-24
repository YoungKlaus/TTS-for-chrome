import { expect, test, describe, spyOn, beforeAll, afterAll } from "bun:test";
import { createError, isError, createGithubIssueFromError, TErrorDetails } from "./error-helpers";

describe("error-helpers", () => {
  describe("createError", () => {
    test("should create an error object with error: true", () => {
      const details: TErrorDetails = {
        errorCode: "TEST_CODE",
        errorTitle: "Test Title",
        errorMessage: "Test Message",
      };
      const result = createError(details);
      expect(result).toEqual({
        error: true,
        errorCode: "TEST_CODE",
        errorTitle: "Test Title",
        errorMessage: "Test Message",
      });
    });
  });

  describe("isError", () => {
    test("should return true for valid error objects", () => {
      expect(isError({ error: true })).toBe(true);
      expect(isError({ error: true, some: "other" })).toBe(true);
    });

    test("should return false for invalid error objects", () => {
      expect(isError({ error: false })).toBe(false);
      expect(isError({ notError: true })).toBe(false);
      expect(isError(null)).toBe(false);
      expect(isError(undefined)).toBe(false);
      expect(isError("string")).toBe(false);
      expect(isError(123)).toBe(false);
      expect(isError({})).toBe(false);
    });
  });

  describe("createGithubIssueFromError", () => {
    beforeAll(() => {
      // @ts-ignore
      global.chrome = {
        runtime: {
          getManifest: () => ({ version: "1.2.3" }),
        },
      };

      // @ts-ignore
      global.navigator = {
        userAgent: "TestAgent",
      };

      // @ts-ignore
      global.window = global.window || {};
      // @ts-ignore
      global.window.open = () => {};
    });

    test("should call window.open with the correct URL", () => {
      // @ts-ignore
      const openSpy = spyOn(global.window, "open");
      const error = createError({
        errorCode: "ERR_001",
        errorTitle: "Sample Error",
        errorMessage: "Something went wrong",
      });

      createGithubIssueFromError(error);

      expect(openSpy).toHaveBeenCalled();
      const calledUrl = openSpy.mock.calls[0][0] as string;
      expect(calledUrl).toContain("https://github.com/pgmichael/wavenet-for-chrome/issues/new");
      expect(calledUrl).toContain("title=Sample%20Error");
      expect(calledUrl).toContain("ERR_001");
      expect(calledUrl).toContain("Something%20went%20wrong");
      expect(calledUrl).toContain("1.2.3"); // extension version
      expect(calledUrl).toContain("TestAgent"); // user agent
    });
  });
});
