export type Ok<TValue> = {
  readonly ok: true;
  readonly value: TValue;
};

export type Err<TError> = {
  readonly ok: false;
  readonly error: TError;
};

export type Result<TValue, TError> = Ok<TValue> | Err<TError>;

export type ResultMatcher<TValue, TError, TOutput> = {
  readonly ok: (value: TValue) => TOutput;
  readonly err: (error: TError) => TOutput;
};

/** Creates a successful result. */
export function ok<TValue>(value: TValue): Ok<TValue> {
  return { ok: true, value };
}

/** Creates a failed result. */
export function err<TError>(error: TError): Err<TError> {
  return { ok: false, error };
}

/** Narrows a result to its successful variant. */
export function isOk<TValue, TError>(
  result: Result<TValue, TError>,
): result is Ok<TValue> {
  return result.ok;
}

/** Narrows a result to its failed variant. */
export function isErr<TValue, TError>(
  result: Result<TValue, TError>,
): result is Err<TError> {
  return !result.ok;
}

/** Transforms a successful value, leaving failures untouched. */
export function map<TValue, TError, TOutput>(
  result: Result<TValue, TError>,
  transform: (value: TValue) => TOutput,
): Result<TOutput, TError> {
  return isOk(result) ? ok(transform(result.value)) : result;
}

/** Transforms an error, leaving successful values untouched. */
export function mapError<TValue, TError, TOutputError>(
  result: Result<TValue, TError>,
  transform: (error: TError) => TOutputError,
): Result<TValue, TOutputError> {
  return isErr(result) ? err(transform(result.error)) : result;
}

/** Chains another result-producing operation after a success. */
export function andThen<TValue, TError, TOutput, TOutputError>(
  result: Result<TValue, TError>,
  transform: (value: TValue) => Result<TOutput, TOutputError>,
): Result<TOutput, TError | TOutputError> {
  return isOk(result) ? transform(result.value) : result;
}

/** Selects a handler based on the result variant. */
export function match<TValue, TError, TOutput>(
  result: Result<TValue, TError>,
  matcher: ResultMatcher<TValue, TError, TOutput>,
): TOutput {
  return isOk(result) ? matcher.ok(result.value) : matcher.err(result.error);
}

/** Returns the success value or throws the stored error. */
export function unwrap<TValue, TError>(result: Result<TValue, TError>): TValue {
  if (isOk(result)) {
    return result.value;
  }
  throw result.error;
}

/** Returns the success value or the supplied fallback. */
export function unwrapOr<TValue, TError>(
  result: Result<TValue, TError>,
  fallback: TValue,
): TValue {
  return isOk(result) ? result.value : fallback;
}
