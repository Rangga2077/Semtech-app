import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import en from "@/lib/i18n/messages/en.json";
import { TUTOR_DEVICE_KEY } from "@/features/tutor/device-store";
import type { TutorWorkspaceProps } from "@/components/tutor/tutor-workspace";

vi.mock("@/features/tutor/actions", () => ({
  listConversationsAction: vi.fn(async () => ({ ok: true, data: [] })),
  loadConversationAction: vi.fn(async () => ({ ok: true, data: [] })),
  deleteConversationAction: vi.fn(async () => ({ ok: true, data: null })),
}));

const base: TutorWorkspaceProps = {
  storage: "device",
  initialStatus: { state: "online", models: [{ name: "llama3.2:1b", parameterSize: "1.2B" }, { name: "llama3.2:3b", parameterSize: "3.2B" }] },
  preferredModel: "llama3.2:3b",
  contextLength: 4096,
  lessons: [{ slug: "resistance-and-ohms-law", title: "Resistance and Ohm's Law", trackCode: "T01" }],
  initialLessonSlug: null,
  initialConversations: [],
  initialConversation: null,
};

async function renderWorkspace(props: Partial<TutorWorkspaceProps> = {}) {
  const { TutorWorkspace } = await import("@/components/tutor/tutor-workspace");
  return render(
    <NextIntlClientProvider locale="en" messages={en}>
      <TutorWorkspace {...base} {...props} />
    </NextIntlClientProvider>,
  );
}

function ndjsonResponse(lines: unknown[]): Response {
  const encoder = new TextEncoder();
  return new Response(
    new ReadableStream({
      start(controller) {
        for (const line of lines) controller.enqueue(encoder.encode(`${JSON.stringify(line)}\n`));
        controller.close();
      },
    }),
    { headers: { "content-type": "application/x-ndjson" } },
  );
}

describe("TutorWorkspace", () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.history.replaceState(null, "", "/tutor");
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("selects the preferred installed model and offers lesson starters", async () => {
    await renderWorkspace({ initialLessonSlug: "resistance-and-ohms-law" });
    expect(screen.getByRole("combobox", { name: /model/i })).toHaveValue("llama3.2:3b");
    expect(screen.getByText("Explain the main idea of “Resistance and Ohm's Law” from zero.")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("radio", { name: "Practice" }));
    expect(screen.getByText("Give me 3 practice questions about “Resistance and Ohm's Law”.")).toBeInTheDocument();
  });

  it("streams a reply from the app endpoint and stores the conversation on the device", async () => {
    const fetchMock = vi.fn(async () =>
      ndjsonResponse([
        { type: "meta", conversationId: null, model: "llama3.2:3b", persisted: false },
        { type: "delta", text: "Voltage is **electrical pressure**" },
        { type: "delta", text: "." },
        { type: "done", reason: "stop", saved: false },
      ]),
    );
    vi.stubGlobal("fetch", fetchMock);
    await renderWorkspace();

    await userEvent.type(screen.getByRole("textbox", { name: "Your question" }), "What is voltage?{Enter}");

    await waitFor(() => expect(screen.getByText("electrical pressure")).toBeInTheDocument());
    expect(screen.getByText("electrical pressure").tagName).toBe("STRONG");
    expect(screen.getByText("Stored in this browser")).toBeInTheDocument();

    // It called the academy's own route, never Ollama.
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("/api/tutor/chat");
    expect(JSON.parse(init.body as string)).toMatchObject({ mode: "explain", model: "llama3.2:3b", message: "What is voltage?", history: [] });

    const stored = JSON.parse(window.localStorage.getItem(TUTOR_DEVICE_KEY)!);
    expect(stored).toHaveLength(1);
    expect(stored[0].title).toBe("What is voltage?");
    expect(stored[0].messages.map((m: { role: string }) => m.role)).toEqual(["user", "assistant"]);
    const history = screen.getByRole("region", { name: "Conversation history" });
    expect(within(history).getByText("What is voltage?")).toBeInTheDocument();
  });

  it("puts the question back and explains when the tutor is busy", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => Response.json({ error: "busy" }, { status: 429 })));
    await renderWorkspace();
    const input = screen.getByRole("textbox", { name: "Your question" });
    await userEvent.type(input, "Hello{Enter}");
    expect(await screen.findByRole("alert")).toHaveTextContent("still answering another question");
    expect(input).toHaveValue("Hello");
    expect(window.localStorage.getItem(TUTOR_DEVICE_KEY)).toBeNull();
  });

  it("shows setup help instead of a chat when Ollama is offline", async () => {
    await renderWorkspace({ initialStatus: { state: "offline" }, initialLessonSlug: "resistance-and-ohms-law" });
    expect(screen.getByText("The tutor is offline")).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Your question" })).toBeDisabled();
    expect(screen.getByRole("link", { name: "Study “Resistance and Ohm's Law”" })).toHaveAttribute("href", "/lessons/resistance-and-ohms-law");
    expect(screen.getByRole("button", { name: "Check again" })).toBeInTheDocument();
  });
});
