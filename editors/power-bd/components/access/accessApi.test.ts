import { gateVerdict, refusesReading } from "../../kit/access/access.js";
import { probeDrive } from "./accessApi.js";

vi.mock("@powerhousedao/reactor-browser", () => ({
  ambientRenownTokenProvider: () => Promise.resolve("a-token"),
}));

type Answered = { status?: number; body: unknown } | "down";

const YES = { body: { data: { documentServed: true } } };
const NO = { body: { data: { documentServed: false } } };
const FOUND = { body: { data: { document: { document: { id: "drive-1" } } } } };
const ABSENT = { body: { data: { document: null } } };
const refusal = (code: string) => ({
  body: { errors: [{ message: "No", extensions: { code } }] },
});

/** A server with one answer to the short question and one to reading the drive. */
function server(answers: { served: Answered; document: Answered }) {
  const asked: {
    url: string;
    what: string;
    id: unknown;
    token: string | null;
  }[] = [];
  vi.stubGlobal("fetch", (url: string, init: RequestInit) => {
    const { query, variables } = JSON.parse(init.body as string) as {
      query: string;
      variables: { id: string };
    };
    const what = query.includes("documentServed") ? "served" : "document";
    asked.push({
      url,
      what,
      id: variables.id,
      token: new Headers(init.headers).get("authorization"),
    });
    const answer = answers[what];
    return answer === "down"
      ? Promise.reject(new Error("offline"))
      : Promise.resolve(
          new Response(JSON.stringify(answer.body), {
            status: answer.status ?? 200,
          }),
        );
  });
  return asked;
}

const probe = () => probeDrive("https://server", "drive-1");

describe("probeDrive", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("asks once, and never for the drive's records, when the person may read it", async () => {
    const asked = server({ served: YES, document: FOUND });
    expect(await probe()).toEqual({ kind: "allowed" });
    expect(asked).toEqual([
      {
        url: "https://server/graphql",
        what: "served",
        id: "drive-1",
        token: "Bearer a-token",
      },
    ]);
  });

  it.each<[string, Answered]>([
    ["no", NO],
    ["nothing", { body: { data: { documentServed: null } } }],
    [
      "an error beside a yes",
      { body: { data: { documentServed: true }, errors: [{ message: "x" }] } },
    ],
    [
      "an unknown field",
      { status: 400, body: { errors: [{ message: "Cannot query field" }] } },
    ],
    ["HTTP 401", { status: 401, body: null }],
    ["HTTP 502 with a yes", { status: 502, body: YES.body }],
    ["no connection", "down"],
  ])(
    "lets reading the drive decide when the short answer is %s",
    async (_name, served) => {
      const notFound = "The space was not found on this server.";
      const verdicts: [Answered, unknown][] = [
        [FOUND, { kind: "allowed" }],
        [refusal("UNAUTHENTICATED"), { kind: "anonymous" }],
        [{ status: 401, body: null }, { kind: "anonymous" }],
        [refusal("FORBIDDEN"), { kind: "unauthorized" }],
        [ABSENT, { kind: "unreachable", detail: notFound }],
        [
          "down",
          {
            kind: "unreachable",
            detail: "The server could not be reached (offline).",
          },
        ],
      ];
      for (const [document, verdict] of verdicts) {
        const asked = server({ served, document });
        expect(await probe()).toEqual(verdict);
        expect(asked.map((a) => a.what)).toEqual(["served", "document"]);
      }
    },
  );

  it("shuts out a person whose access was removed the next time it asks", async () => {
    server({ served: YES, document: FOUND });
    expect(refusesReading(await probe())).toBe(false);
    server({ served: NO, document: refusal("FORBIDDEN") });
    const now = await probe();
    expect(refusesReading(now)).toBe(true);
    expect(gateVerdict(now, "0xme")).toEqual({
      kind: "unauthorized",
      address: "0xme",
    });
  });

  it("takes a no alone as no refusal, since a missing drive gets it too", async () => {
    server({ served: NO, document: ABSENT });
    expect(refusesReading(await probe())).toBe(false);
  });
});
