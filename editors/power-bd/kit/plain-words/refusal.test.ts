import { expect, it, vi } from "vitest";
import { plainRefusal } from "./refusal.js";

const ID = "1b9d6bcd-bbfd-4b2d-9b5d-ab8dfbbd4bed";

it.each([
  [
    "Only a draft proposal can be edited",
    "Only a draft proposal can be edited.",
  ],
  [`NextStep ${ID} not found`, "This next step is no longer here."],
  [`Use case ${ID} already exists`, "This use case is already here."],
  [
    `Row ${ID} is engaged and cannot change`,
    "This row is engaged and cannot change.",
  ],
  [
    `Adjustment ${ID} not found in option ${ID}`,
    "This adjustment is no longer here.",
  ],
  [
    `The outcome of submission ${ID} is already recorded`,
    "The outcome of submission is already recorded.",
  ],
  ['Use case code "A1" is already used', 'Use case code "A1" is already used.'],
])("says %s without ids", (reason, said) => {
  expect(plainRefusal(reason)).toBe(said);
});

it("keeps a reason that only a program understands in the console", () => {
  const logged = vi.spyOn(console, "error").mockImplementation(() => {});
  const reason = '[{ "code": "invalid_type", "path": ["name"] }]';
  expect(plainRefusal(reason)).toBe(
    "We couldn't save this change. Please try again.",
  );
  expect(logged).toHaveBeenCalledWith(
    "Couldn't save this change:",
    new Error(reason),
  );
  logged.mockRestore();
});
