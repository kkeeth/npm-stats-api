import assert from "node:assert/strict";
import { afterEach, describe, mock, test } from "node:test";
import superagent from "superagent";
import * as lib from "../index.js";

// index.d.ts declares the functions at the top level, but they are actually
// exported under `npm`.
const { stat, details } = (lib as unknown as { npm: typeof lib }).npm;

// Replace superagent's `get` so that no test touches the network.
const mockGet = (respond: () => unknown) =>
  mock.method(superagent, "get", (() => ({
    timeout: async () => respond()
  })) as any);

const mockHttpError = (
  status: number,
  message: string,
  path: string,
  error: string
) =>
  mockGet(() => {
    throw {
      message,
      status,
      response: { error: { path, text: JSON.stringify({ error }) } }
    };
  });

const networkError = {
  message: "getaddrinfo ENOTFOUND api.npmjs.org",
  errno: -3008,
  code: "ENOTFOUND",
  syscall: "getaddrinfo",
  hostname: "api.npmjs.org",
  response: undefined
};

const mockNetworkError = () =>
  mockGet(() => {
    throw networkError;
  });

const assertRequested = (get: ReturnType<typeof mockGet>, url: string) =>
  assert.deepEqual(
    get.mock.calls.map((call: { arguments: unknown[] }) => call.arguments[0]),
    [url]
  );

afterEach(() => mock.restoreAll());

describe("Throw exception error", () => {
  test("stat method: should receive 500 error when there is a network error", async () => {
    mockNetworkError();

    await assert.rejects(stat("npm-stats-api", "2022-01-01", "2022-02-15"), {
      name: "NpmException",
      message: networkError.message,
      statusCode: 500,
      body: networkError
    });
  });

  test("stat method: should receive 404 error when a non-existent package name is passed it", async () => {
    const path = "/downloads/point/2022-01-01:2022-02-15/hoge";
    const get = mockHttpError(
      404,
      "Not Found",
      path,
      "package hoge is not found"
    );

    await assert.rejects(stat("hoge", "2022-01-01", "2022-02-15"), {
      name: "NpmException",
      message: "Not Found",
      statusCode: 404,
      body: { path, error: "package hoge is not found" }
    });
    assertRequested(get, `https://api.npmjs.org${path}`);
  });

  test("stat method: should receive 400 error when an arbitrary string is passed for start date", async () => {
    const path = "/downloads/point/hoge:2022-02-15/npm-stats-api";
    const get = mockHttpError(400, "Bad Request", path, "invalid date");

    await assert.rejects(stat("npm-stats-api", "hoge", "2022-02-15"), {
      name: "NpmException",
      message: "Bad Request",
      statusCode: 400,
      body: { path, error: "invalid date" }
    });
    assertRequested(get, `https://api.npmjs.org${path}`);
  });

  test("stat method: should receive 400 error when an arbitrary string is passed for end date", async () => {
    const path = "/downloads/point/2022-01-01:hoge/npm-stats-api";
    const get = mockHttpError(400, "Bad Request", path, "invalid date");

    await assert.rejects(stat("npm-stats-api", "2022-01-01", "hoge"), {
      name: "NpmException",
      message: "Bad Request",
      statusCode: 400,
      body: { path, error: "invalid date" }
    });
    assertRequested(get, `https://api.npmjs.org${path}`);
  });

  test("details method: should receive 500 error when there is a network error", async () => {
    mockNetworkError();

    await assert.rejects(details("npm-stats-api"), {
      name: "NpmException",
      message: networkError.message,
      statusCode: 500,
      body: networkError
    });
  });
});

describe("Patterns that process normally", () => {
  test("stat method: should receive 200 ok when a existent package name, valid start date and end date are passed it", async () => {
    const response = {
      statusCode: 200,
      body: {
        downloads: 628,
        start: "2022-01-01",
        end: "2022-02-15",
        package: "npm-stats-api"
      }
    };
    const get = mockGet(() => response);

    assert.deepEqual(
      await stat("npm-stats-api", "2022-01-01", "2022-02-15"),
      response
    );
    assertRequested(
      get,
      "https://api.npmjs.org/downloads/point/2022-01-01:2022-02-15/npm-stats-api"
    );
  });

  test("details method: should receive 200 ok when a existent package name is passed it", async () => {
    const response = {
      statusCode: 200,
      body: {
        "dist-tags": { latest: "3.0.0" },
        license: "MIT",
        name: "npm-stats-api"
      }
    };
    const get = mockGet(() => response);

    assert.deepEqual(await details("npm-stats-api"), response);
    assertRequested(get, "https://registry.npmjs.org/npm-stats-api");
  });
});
