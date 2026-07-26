import { describe, expect, expectTypeOf, it, vi } from "vitest";

import {
  andThen,
  err,
  isErr,
  isOk,
  map,
  mapError,
  match,
  ok,
  unwrap,
  unwrapOr,
  type Result,
} from "../src/index.js";

describe("result constructors and predicates", () => {
  it("creates and narrows successful results", () => {
    const result: Result<number, string> = ok(42);

    expect(result).toEqual({ ok: true, value: 42 });
    expect(isOk(result)).toBe(true);
    expect(isErr(result)).toBe(false);
    if (isOk(result)) {
      expectTypeOf(result.value).toEqualTypeOf<number>();
    }
  });

  it("creates and narrows failed results", () => {
    const result: Result<number, string> = err("broken");

    expect(result).toEqual({ ok: false, error: "broken" });
    expect(isOk(result)).toBe(false);
    expect(isErr(result)).toBe(true);
    if (isErr(result)) {
      expectTypeOf(result.error).toEqualTypeOf<string>();
    }
  });
});

describe("map", () => {
  it("transforms a success", () => {
    expect(map(ok(2), (value) => value * 3)).toEqual(ok(6));
  });

  it("preserves a failure without calling the transform", () => {
    const result = err("broken");
    const transform = vi.fn<(value: never) => unknown>();

    expect(map(result, transform)).toBe(result);
    expect(transform).not.toHaveBeenCalled();
  });
});

describe("mapError", () => {
  it("transforms a failure", () => {
    expect(mapError(err("broken"), (error) => error.length)).toEqual(err(6));
  });

  it("preserves a success without calling the transform", () => {
    const result = ok(42);
    const transform = vi.fn<(error: never) => unknown>();

    expect(mapError(result, transform)).toBe(result);
    expect(transform).not.toHaveBeenCalled();
  });
});

describe("andThen", () => {
  it("chains a success", () => {
    expect(andThen(ok(2), (value) => ok(String(value)))).toEqual(ok("2"));
  });

  it("can produce a new failure", () => {
    expect(andThen(ok(2), () => err("stopped"))).toEqual(err("stopped"));
  });

  it("preserves an existing failure without calling the transform", () => {
    const result = err("broken");
    const transform = vi.fn<(value: never) => Result<unknown, unknown>>();

    expect(andThen(result, transform)).toBe(result);
    expect(transform).not.toHaveBeenCalled();
  });
});

describe("match", () => {
  const matcher = {
    ok: (value: number) => `value:${value}`,
    err: (error: string) => `error:${error}`,
  };

  it("calls the success handler", () => {
    expect(match(ok(2), matcher)).toBe("value:2");
  });

  it("calls the error handler", () => {
    expect(match(err("broken"), matcher)).toBe("error:broken");
  });
});

describe("unwrap", () => {
  it("returns a success value", () => {
    expect(unwrap(ok(42))).toBe(42);
  });

  it("throws a failure error", () => {
    const failure = new Error("broken");
    expect(() => unwrap(err(failure))).toThrow(failure);
  });
});

describe("unwrapOr", () => {
  it("returns a success value instead of the fallback", () => {
    expect(unwrapOr(ok(42), 0)).toBe(42);
  });

  it("returns the fallback for a failure", () => {
    expect(unwrapOr(err("broken"), 0)).toBe(0);
  });
});
