/**
 * WARNING: DO NOT EDIT
 * This file is auto-generated and updated by codegen
 */
import type * as documentModelTypes from "document-model";
import { lazy } from "react";
import type { Market as documentModel } from "../../document-models/market/index.js";

/** Document editor module for the "powerbd/market" document type */
export const MarketEditor: documentModelTypes.EditorModule<
  documentModelTypes.DocumentOf<typeof documentModel>,
  documentModelTypes.ActionOf<typeof documentModel>
> = {
  Component: lazy(() => import("./editor.js")),
  documentTypes: ["powerbd/market"],
  config: {
    id: "market-editor",
    name: "Market Editor",
  },
};
