/**
 * WARNING: DO NOT EDIT
 * This file is auto-generated and updated by codegen
 */
import type * as documentModelTypes from "document-model";
import { lazy } from "react";
import type { Decision as documentModel } from "../../document-models/decision/index.js";

/** Document editor module for the "powerbd/decision" document type */
export const DecisionEditor: documentModelTypes.EditorModule<
  documentModelTypes.DocumentOf<typeof documentModel>,
  documentModelTypes.ActionOf<typeof documentModel>
> = {
  Component: lazy(() => import("./editor.js")),
  documentTypes: ["powerbd/decision"],
  config: {
    id: "decision-editor",
    name: "Decision Editor",
  },
};
