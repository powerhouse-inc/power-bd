import { expect, it } from "vitest";
import { revisionsFrom, revisionsQuery } from "./revisions.js";

it("asks for many documents in one question", () => {
  const { query, variables } = revisionsQuery(["a", "b"]);
  expect(query.match(/document\(idOrSlug/g)).toHaveLength(2);
  expect(variables).toEqual({ i0: "a", i1: "b" });
});

it("reads how far each is, and leaves out what the server refused", () => {
  const body = {
    data: {
      d0: {
        document: {
          revisionsList: [
            { scope: "global", revision: 4 },
            { scope: "local", revision: 1 },
          ],
        },
      },
      d1: null,
    },
    errors: [{ message: "Forbidden" }],
  };
  expect(revisionsFrom(["a", "b"], body)).toEqual(
    new Map([["a", { global: 4, local: 1 }]]),
  );
});

it("tells no answer from an empty one", () => {
  expect(revisionsFrom(["a"], { data: null })).toBeUndefined();
  expect(revisionsFrom(["a"], null)).toBeUndefined();
  expect(revisionsFrom([], { data: {} })).toEqual(new Map());
});
