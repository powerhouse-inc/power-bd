/**
 * The drive app's root. Codegen writes it once and leaves it, and the scaffold
 * in ./components, alone from then on, so edit it as you need.
 */
import { useSetPHAppConfig } from "@powerhousedao/reactor-browser";
import type { EditorProps } from "document-model";
import { useEffect } from "react";
import { AccessGate } from "./components/access/AccessGate.js";
import { DriveDataProvider } from "./components/data/driveData.js";
import { Shell } from "./components/Shell.js";
import { editorConfig } from "./config.js";
import { startDriveAppInstall } from "./drive-app-install.js";

/** Editor component for the app */
export default function Editor({ document, children }: EditorProps) {
  // set the config for this app
  // you can update these configs in `./config.ts`
  useSetPHAppConfig(editorConfig);
  // The browser installs this app under its own name and icon, not as Connect.
  useEffect(() => startDriveAppInstall(), []);
  // The drive is the document; without it there is nothing to show yet.
  if (!document) return null;
  return (
    <AccessGate driveId={document.header.id}>
      <DriveDataProvider driveId={document.header.id}>
        <Shell driveId={document.header.id}>{children}</Shell>
      </DriveDataProvider>
    </AccessGate>
  );
}
