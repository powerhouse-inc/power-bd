/**
 * WARNING: DO NOT EDIT
 * This file is auto-generated and updated by codegen
 */
import type * as documentModelTypes from "document-model";
import { lazy } from "react";
import type { Opportunity as documentModel } from "../../document-models/opportunity/index.js";

/** Document editor module for the "powerbd/opportunity" document type */
export const OpportunityEditor: documentModelTypes.EditorModule<
  documentModelTypes.DocumentOf<typeof documentModel>,
  documentModelTypes.ActionOf<typeof documentModel>
> = {
  Component: lazy(() => import("./editor.js")),
  documentTypes: ["powerbd/opportunity"],
  config: {
    id: "opportunity-editor",
    name: "Opportunity Editor",
  },
};
