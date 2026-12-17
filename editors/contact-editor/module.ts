/**
 * WARNING: DO NOT EDIT
 * This file is auto-generated and updated by codegen
 */
import type * as documentModelTypes from "document-model";
import { lazy } from "react";
import type { Contact as documentModel } from "../../document-models/contact/index.js";

/** Document editor module for the "powerbd/contact" document type */
export const ContactEditor: documentModelTypes.EditorModule<
  documentModelTypes.DocumentOf<typeof documentModel>,
  documentModelTypes.ActionOf<typeof documentModel>
> = {
  Component: lazy(() => import("./editor.js")),
  documentTypes: ["powerbd/contact"],
  config: {
    id: "contact-editor",
    name: "Contact Editor",
  },
};
