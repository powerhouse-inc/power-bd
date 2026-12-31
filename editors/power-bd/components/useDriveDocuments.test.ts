import type { PHDocument } from "document-model";
import { utils as contact } from "document-models/contact";
import { utils as lead } from "document-models/lead";
import { describe, expect, it, vi } from "vitest";
import {
  useContactDocumentsInSelectedDrive,
  useLeadDocumentsInSelectedDrive,
} from "./useDriveDocuments.js";

const drive = vi.hoisted(() => ({ documents: undefined as unknown }));
vi.mock("./data/driveData.js", () => ({
  useDriveDocuments: () => drive.documents,
}));

describe("the records of one type", () => {
  it("are the ones of that type, in the same list until the records change", () => {
    expect(useLeadDocumentsInSelectedDrive()).toBeUndefined();
    const [a, b, c]: PHDocument[] = [
      lead.createDocument(),
      contact.createDocument(),
      lead.createDocument(),
    ];
    drive.documents = [a, b];
    const first = useLeadDocumentsInSelectedDrive();
    expect(first).toEqual([a]);
    expect(useLeadDocumentsInSelectedDrive()).toBe(first);
    expect(useContactDocumentsInSelectedDrive()).toEqual([b]);

    drive.documents = [a, b, c];
    expect(useLeadDocumentsInSelectedDrive()).toEqual([a, c]);
  });
});
