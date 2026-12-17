/**
 * WARNING: DO NOT EDIT
 * This file is auto-generated and updated by codegen
 */
import type * as documentModelTypes from "document-model";
import { lazy } from "react";
import type { Proposal as documentModel } from "../../document-models/proposal/index.js";

/** Document editor module for the "powerbd/proposal" document type */
export const ProposalEditor: documentModelTypes.EditorModule<
  documentModelTypes.DocumentOf<typeof documentModel>,
  documentModelTypes.ActionOf<typeof documentModel>
> = {
  Component: lazy(() => import("./editor.js")),
  documentTypes: ["powerbd/proposal"],
  config: {
    id: "proposal-editor",
    name: "Proposal Editor",
  },
};
