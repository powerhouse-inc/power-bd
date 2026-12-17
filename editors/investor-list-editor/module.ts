/**
 * WARNING: DO NOT EDIT
 * This file is auto-generated and updated by codegen
 */
import type * as documentModelTypes from "document-model";
import { lazy } from "react";
import type { InvestorList as documentModel } from "../../document-models/investor-list/index.js";

/** Document editor module for the "powerbd/investor-list" document type */
export const InvestorListEditor: documentModelTypes.EditorModule<
  documentModelTypes.DocumentOf<typeof documentModel>,
  documentModelTypes.ActionOf<typeof documentModel>
> = {
  Component: lazy(() => import("./editor.js")),
  documentTypes: ["powerbd/investor-list"],
  config: {
    id: "investor-list-editor",
    name: "Investor List Editor",
  },
};
