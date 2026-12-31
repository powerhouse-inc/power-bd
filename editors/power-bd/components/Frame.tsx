import {
  createContext,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import type { PlaceId } from "../kit/places.js";
import type { SidebarState } from "../kit/sidebar/index.js";
import { usePhone, usePhoneSidebar } from "../phone/phone-sidebar.js";
import { Icon, Sprite } from "./Icon.js";
import { PlacesDrawer } from "./PlacesDrawer.js";
import { useNarrow } from "./shared/useNarrow.js";
import { useLeaveDrawer } from "./useSteps.js";

const MenuContext = createContext<{
  open: () => void;
  button: RefObject<HTMLButtonElement | null>;
} | null>(null);

/** Opens the places, first in the top bar; shown only where they are a drawer. */
export function MenuButton() {
  const { open, button } = useContext(MenuContext) ?? {};
  return open ? (
    <button
      ref={button}
      type="button"
      className="pb-btn pb-btn--ghost pb-btn--sm pb-btn--icon pb-topbar__menu"
      aria-label="Open the menu"
      onClick={open}
    >
      <Icon name="sidebar" />
    </button>
  ) : null;
}

/** How the sidebar shows, and what its places and its own button do. */
export interface SidebarShape {
  state: SidebarState;
  onToggle: () => void;
  onPick: (id: PlaceId) => void;
}

/**
 * The sidebar and the page beside it. On a phone, also on its side, and in a
 * window as narrow, the sidebar is a drawer: closed until asked for, with its
 * names shown, and closed again by a choice. A phone gives the app the whole
 * screen, and Connect's bar of apps comes and goes with the drawer.
 *
 * Whether the drawer is open is known here only, so that the page isn't drawn
 * again while it slides.
 */
export function Frame({
  hasChat,
  shape,
  sidebar,
  over,
  children,
}: {
  /** The agent's panel is open beside the page. */
  hasChat: boolean;
  /** The sidebar where it is no drawer. */
  shape: SidebarShape;
  sidebar: (shape: SidebarShape) => ReactNode;
  /** Dialogs, over all of it. */
  over: ReactNode;
  children: ReactNode;
}) {
  const phone = usePhone();
  const narrow = useNarrow();
  const hasDrawer = phone || narrow;
  const [isOpen, setOpen] = useState(false);
  if (isOpen && !hasDrawer) setOpen(false);
  const close = () => setOpen(false);
  const { stage, page, drawer, behind } = usePhoneSidebar({
    on: hasDrawer,
    open: isOpen,
    onOpen: () => setOpen(true),
    onClose: close,
  });
  const leaveDrawer = useLeaveDrawer();
  const button = useRef<HTMLButtonElement>(null);
  const menu = useMemo(() => ({ open: () => setOpen(true), button }), []);

  // No class that comes and goes with the drawer: the browser would go over the
  // styles of the whole page each time, and hold up the slide.
  const root = `pb-root pb-fill-height pb-fill-height--full${phone ? " pb-root--phone" : ""}${hasDrawer ? " pb-root--drawer" : ""}`;
  const rail = shape.state === "rail" ? " pb-app--rail" : "";
  const app = `pb-app${hasChat ? " pb-app--chat" : ""}${hasDrawer ? " pb-app--drawer" : rail}`;
  return (
    <div className={root}>
      <Sprite />
      <div ref={page} inert={behind} className={app}>
        {hasDrawer ? null : sidebar(shape)}
        <MenuContext value={menu}>{children}</MenuContext>
      </div>
      <div data-app-place="">
        {stage ? (
          <PlacesDrawer
            stage={stage}
            area={drawer}
            opener={button}
            onClose={close}
          >
            {sidebar({
              state: "open",
              onToggle: close,
              onPick: (id) => {
                close();
                leaveDrawer(() => shape.onPick(id));
              },
            })}
          </PlacesDrawer>
        ) : null}
      </div>
      {over}
    </div>
  );
}
