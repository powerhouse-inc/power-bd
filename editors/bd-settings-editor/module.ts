/**
 * WARNING: DO NOT EDIT
 * This file is auto-generated and updated by codegen
 */
import type * as documentModelTypes from "document-model";
import { lazy } from "react";
import type { BdSettings as documentModel } from "../../document-models/bd-settings/index.js";

/** Document editor module for the "powerbd/settings" document type */
export const BdSettingsEditor: documentModelTypes.EditorModule<
  documentModelTypes.DocumentOf<typeof documentModel>,
  documentModelTypes.ActionOf<typeof documentModel>
> = {
  Component: lazy(() => import("./editor.js")),
  documentTypes: ["powerbd/settings"],
  config: {
    id: "bd-settings-editor",
    name: "BD Settings Editor",
  },
};
