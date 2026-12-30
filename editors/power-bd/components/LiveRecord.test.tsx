import { useSelectedDocumentSafe } from "@powerhousedao/reactor-browser";
import type { PHDocument } from "document-model";
import { renderToString } from "react-dom/server";
import { expect, it, vi } from "vitest";
import { documentModels } from "../../../document-models/document-models.js";

/** Stands for the toolbar of Connect, which reads the document this way. */
function Toolbar() {
  const [document] = useSelectedDocumentSafe();
  return <b>{document?.header.id ?? "loads it from Connect"}</b>;
}
const none = { default: () => null };
vi.mock("../../lead-editor/editor.js", () => ({ default: Toolbar }));
vi.mock("../../bd-settings-editor/editor.js", () => none);
vi.mock("../../contact-editor/editor.js", () => none);
vi.mock("../../decision-editor/editor.js", () => none);
vi.mock("../../investor-list-editor/editor.js", () => none);
vi.mock("../../market-editor/editor.js", () => none);
vi.mock("../../opportunity-editor/editor.js", () => none);
vi.mock("../../playbook-editor/editor.js", () => none);
vi.mock("../../proposal-editor/editor.js", () => none);
vi.mock("./data/driveData.js", () => ({
  useDriveWrite: () => ({ dispatcher: () => () => undefined }),
}));

it("hands the open record to the toolbar, which would load it a second time", async () => {
  const { LiveRecord } = await import("./LiveRecord.js");
  const lead = documentModels
    .find((m) => m.documentModel.global.id === "powerbd/lead")
    ?.utils.createDocument() as unknown as PHDocument;
  expect(renderToString(<LiveRecord document={lead} />)).toContain(
    lead.header.id,
  );
});
