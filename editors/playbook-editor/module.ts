/**
 * WARNING: DO NOT EDIT
 * This file is auto-generated and updated by codegen
 */
import type * as documentModelTypes from "document-model";
import { lazy } from "react";
import type { Playbook as documentModel } from "../../document-models/playbook/index.js";

/** Document editor module for the "powerbd/playbook" document type */
export const PlaybookEditor: documentModelTypes.EditorModule<
  documentModelTypes.DocumentOf<typeof documentModel>,
  documentModelTypes.ActionOf<typeof documentModel>
> = {
  Component: lazy(() => import("./editor.js")),
  documentTypes: ["powerbd/playbook"],
  config: {
    id: "playbook-editor",
    name: "Playbook Editor",
  },
};
