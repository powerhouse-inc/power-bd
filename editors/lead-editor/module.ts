/**
 * WARNING: DO NOT EDIT
 * This file is auto-generated and updated by codegen
 */
import type * as documentModelTypes from "document-model";
import { lazy } from "react";
import type { Lead as documentModel } from "../../document-models/lead/index.js";

/** Document editor module for the "powerbd/lead" document type */
export const LeadEditor: documentModelTypes.EditorModule<
  documentModelTypes.DocumentOf<typeof documentModel>,
  documentModelTypes.ActionOf<typeof documentModel>
> = {
  Component: lazy(() => import("./editor.js")),
  documentTypes: ["powerbd/lead"],
  config: {
    id: "lead-editor",
    name: "Lead Editor",
  },
};
