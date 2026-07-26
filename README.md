# `@lucid-softworks/result`

A small discriminated-union `Result` for APIs where failure should be explicit.
There are no classes and no dependencies.

```ts
import { andThen, err, map, ok, unwrapOr } from "@lucid-softworks/result";

const parsePort = (input: string) => {
  const value = Number(input);
  return Number.isInteger(value) ? ok(value) : err("Invalid port");
};

const result = map(parsePort("3000"), (port) => port + 1);
unwrapOr(result, 8080); // 3001
```

## API

- Constructors and guards: `ok`, `err`, `isOk`, `isErr`
- Transformations: `map`, `mapError`, `andThen`
- Consumption: `match`, `unwrap`, `unwrapOr`
