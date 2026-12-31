import { fullViewLabel, fullViewUrl, isFullView } from "../kit/full-view/index.js";
import { saveStateView, type Place, type SaveState } from "../kit/places.js";
import { shortcutKeys } from "../kit/search/index.js";
import { usePhone } from "../phone/phone-sidebar.js";
import { ChatEntry } from "./chat/ChatEntry.js";
import { MenuButton } from "./Frame.js";
import { Icon } from "./Icon.js";

interface Props {
  place: Place;
  /** The name of the open record, when one is open. */
  record?: string;
  saveState: SaveState;
  onPlace: () => void;
  /** Opens search. */
  onSearch: () => void;
  /** Whether the agent's panel is open. */
  chatOpen?: boolean;
  /** Opens or closes the agent's panel; without it there is no entry. */
  onChat?: () => void;
  /** Opens quick capture; without it there is no Log button. */
  onLog?: () => void;
}

/** Breadcrumb on the left, search in the middle, save state and the agent on the right. */
export function TopBar({
  place,
  record,
  saveState,
  onPlace,
  onSearch,
  chatOpen = false,
  onChat,
  onLog,
}: Props) {
  const full = isFullView(window.location.search);
  // On a phone the app has the whole screen anyway.
  const offersFull = !usePhone() || full;
  const save = saveStateView(saveState);
  const keys = shortcutKeys(navigator.platform);
  return (
    <header className="pb-topbar pb-topbar--search">
      <MenuButton />
      <div className="pb-crumbs">
        <span className="pb-crumbs__item" onClick={onPlace}>
          <Icon name={place.icon} />
          {place.label}
        </span>
        {record ? (
          <>
            <span className="pb-crumbs__sep">/</span>
            <span className="pb-crumbs__item" title={record}>
              {record}
            </span>
          </>
        ) : null}
      </div>
      <div className="pb-topbar__search">
        <button
          type="button"
          className="pb-search-trigger pb-search-trigger--centre"
          aria-haspopup="dialog"
          aria-keyshortcuts="Meta+K Control+K"
          onClick={onSearch}
        >
          <Icon name="search" />
          <span className="pb-search-trigger__label">
            Search leads, people, proposals…
          </span>
          <span className="pb-keys" aria-hidden="true">
            {keys.map((k) => (
              <span className="pb-kbd" key={k}>
                {k}
              </span>
            ))}
          </span>
        </button>
      </div>
      <div className="pb-topbar__actions">
        {onLog ? (
          <button type="button" className="pb-btn pb-btn--ghost pb-btn--sm pb-topbar__log" onClick={onLog}>
            <Icon name="plus" />
            Log
          </button>
        ) : null}
        <span className={save.className} role="status">
          <Icon name={save.icon} />
          {save.label}
        </span>
        {onChat ? <ChatEntry open={chatOpen} onToggle={onChat} /> : null}
        {offersFull ? (
          <button
            type="button"
            className="pb-btn pb-btn--ghost pb-btn--sm pb-btn--icon pb-topbar__full"
            aria-label={fullViewLabel(full)}
            aria-pressed={full}
            title={fullViewLabel(full)}
            onClick={() => window.location.assign(fullViewUrl(window.location.href, !full))}
          >
            <Icon name="expand" />
          </button>
        ) : null}
      </div>
    </header>
  );
}
