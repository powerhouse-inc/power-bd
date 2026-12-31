/** What one view of a shared link makes the server open, through the subgraph's own route. */
import type { SubgraphArgs } from "@powerhousedao/reactor-api";
import { describe, expect, it } from "vitest";
import {
  fingerprint,
  secretFrom,
} from "../../editors/power-bd/kit/share/index.js";
import { SharedRecordsSubgraph } from "./index.js";

const SECRET = secretFrom(new Uint8Array(32).fill(7));
const WRONG = secretFrom(new Uint8Array(32).fill(9));
const RECORDS = 200;

type Edge = { sourceId: string; targetId: string };
type Page = { results: Edge[]; next?: () => Promise<Page> };
type Handler = (
  request: Request,
  ctx: { params: Record<string, string> },
) => Promise<Response>;

/** A drive of 200 records behind a reader that, like the real one, opens every document at the far end of an edge. */
async function server() {
  const share = {
    id: "s1",
    documentId: "dec",
    documentType: "powerbd/decision",
    secretHash: await fingerprint(SECRET),
    createdAt: "2026-01-01T00:00:00.000Z",
    expiresAt: "2999-01-01T00:00:00.000Z",
    revokedAt: null as string | null,
  };
  const docs = new Map<string, { type: string; global: object }>([
    ["settings", { type: "powerbd/settings", global: { shares: [share] } }],
    [
      "dec",
      {
        type: "powerbd/decision",
        global: { question: "Go?", status: "OPEN", references: [] },
      },
    ],
  ]);
  while (docs.size < RECORDS)
    docs.set(`lead-${docs.size}`, { type: "powerbd/lead", global: {} });
  const nodes = [...docs].map(([id, d]) => ({
    id,
    kind: "file",
    documentType: d.type,
  }));
  let edges: Edge[] = nodes.map((n) => ({ sourceId: "drive", targetId: n.id }));
  docs.set("drive", {
    type: "powerhouse/document-drive",
    global: { name: "Northwind BD", nodes },
  });
  const slugs = new Map<string, string>();

  let opened: string[] = [];
  const open = (id: string) => {
    const real = slugs.get(id) ?? id;
    const d = docs.get(real);
    if (!d)
      return Promise.reject(
        Object.assign(new Error("not found"), {
          name: "DocumentNotFoundError",
        }),
      );
    opened.push(real);
    return Promise.resolve({
      header: { id: real, documentType: d.type },
      state: { global: d.global },
    });
  };
  /** One edge to a page when asked about parents, so that a later page counts too. */
  const paged = async (
    all: Edge[],
    farEnd: keyof Edge,
    size: number,
  ): Promise<Page> => {
    const results = all.slice(0, size);
    await Promise.all(results.map((e) => open(e[farEnd])));
    return {
      results,
      next:
        all.length > size
          ? () => paged(all.slice(size), farEnd, size)
          : undefined,
    };
  };
  const readClient = {
    get: open,
    getMany: (ids: string[]) => Promise.all(ids.map(open)),
    getOutgoingRelationshipEdges: (id: string) =>
      paged(
        edges.filter((e) => e.sourceId === id),
        "targetId",
        5000,
      ),
    getIncomingRelationshipEdges: (id: string) => {
      const real = slugs.get(id) ?? id;
      if (!docs.has(real)) return open(real);
      return paged(
        edges.filter((e) => e.targetId === real),
        "sourceId",
        1,
      );
    },
  };
  let handler: Handler | undefined;
  const http = {
    get: (_path: string, _options: object, h: Handler) => {
      handler = h;
      return { dispose: () => undefined };
    },
  };
  await new SharedRecordsSubgraph({
    readClient,
    http,
  } as unknown as SubgraphArgs).onSetup();

  return {
    share,
    docs,
    slugs,
    nodes,
    move: (id: string, ...parents: string[]) => {
      for (const p of parents)
        if (!docs.has(p))
          docs.set(p, { type: "powerhouse/document-drive", global: {} });
      edges = [
        ...edges.filter((e) => e.targetId !== id),
        ...parents.map((sourceId) => ({ sourceId, targetId: id })),
      ];
    },
    view: async (secret = SECRET) => {
      opened = [];
      const { status } = await handler!(
        new Request("https://bd.example/shared"),
        { params: { drive: "drive", secret } },
      );
      return { status, opened: opened.length };
    },
    /** How often the last view opened the drive, with its list of all 200. */
    drives: () => opened.filter((id) => id === "drive").length,
  };
}

describe("a view of a shared link", () => {
  it("opens the few documents it needs, not all 200 of the space", async () => {
    const s = await server();
    // Before: 203 for the page and 202 for a wrong secret.
    expect(await s.view()).toEqual({ status: 200, opened: 5 });
    expect(await s.view(WRONG)).toEqual({ status: 404, opened: 3 });
  });

  it("does not open the drive again for each of the many names of a market", async () => {
    const s = await server();
    s.share.documentType = "powerbd/market";
    const naming = async (count: number) => {
      const organisationIds = Array.from(
        { length: count },
        (_, i) => `lead-${i + 2}`,
      );
      s.docs.set("dec", {
        type: "powerbd/market",
        global: {
          players: [],
          publishedFigures: [],
          segments: [{ id: "g", name: "Funds", organisationIds }],
        },
      });
      expect((await s.view()).status).toBe(200);
      return s.drives();
    };
    // The drive itself, the settings and the market, then one for each name checked alone.
    expect(await naming(20)).toBe(23);
    // Before: 63.
    expect(await naming(60)).toBe(3);
  });

  it("closes at once when the record leaves the drive or the link is stopped", async () => {
    const s = await server();
    s.move("dec", "elsewhere");
    expect((await s.view()).status).toBe(404);
    // Back in the drive, which is the last of its three parents.
    s.move("dec", "elsewhere", "another", "drive");
    expect((await s.view()).status).toBe(200);
    s.share.revokedAt = "2026-01-02T00:00:00.000Z";
    expect((await s.view()).status).toBe(404);
  });

  it("takes no slug for an id, and passes over settings that were deleted", async () => {
    const s = await server();
    s.nodes.unshift({
      id: "deleted",
      kind: "file",
      documentType: "powerbd/settings",
    });
    expect((await s.view()).status).toBe(200);
    s.slugs.set("dec-slug", "dec");
    s.nodes.push({
      id: "dec-slug",
      kind: "file",
      documentType: "powerbd/decision",
    });
    s.share.documentId = "dec-slug";
    expect((await s.view()).status).toBe(404);
  });
});
