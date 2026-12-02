/**
 * Research hub: OpenAlex search with filters, saving to the reading list,
 * Jo's plain explanation, ORCID validation, and research collaborations.
 */
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const api = vi.hoisted(() => ({
  search: vi.fn(),
  readingList: vi.fn(),
  save: vi.fn(),
  update: vi.fn(),
  remove: vi.fn(),
  profile: vi.fn(),
  updateProfile: vi.fn(),
  explain: vi.fn(),
  collaborations: vi.fn(),
  startCollaboration: vi.fn(),
  joinCollaboration: vi.fn(),
}));

vi.mock("@bridgelyn/auth", () => ({
  DashboardShell: ({ title, children }: { title: string; children: React.ReactNode }) => (
    <main>
      <h1>{title}</h1>
      {children}
    </main>
  ),
  useAppSelector: (select: (state: { auth: { user: { id: string } } }) => unknown) => select({ auth: { user: { id: "me" } } }),
}));
vi.mock("../api/research", () => ({ researchApi: api }));

import { ResearchPage } from "../pages/ResearchPage";

const WORK = {
  work_id: "W1",
  title: "Crop yield prediction with satellite data",
  authors: ["A. Rao", "S. Iyer"],
  more_authors: 3,
  year: 2024,
  venue: "Remote Sensing",
  url: "https://example.org/paper",
  doi: "https://doi.org/10.1/x",
  is_oa: true,
  cited_by: 42,
  topic: "Remote sensing in agriculture",
  abstract: "We predict crop yields from satellite images.",
  saved: false,
};

beforeAll(() => {
  class IO {
    observe() {}
    unobserve() {}
    disconnect() {}
    takeRecords() {
      return [];
    }
  }
  Object.defineProperty(window, "IntersectionObserver", { writable: true, value: IO });
});

function renderResearch() {
  render(
    <MemoryRouter>
      <ResearchPage />
    </MemoryRouter>,
  );
}

describe("ResearchPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.readingList.mockResolvedValue([]);
    api.profile.mockResolvedValue({ orcid: "", scholar_url: "", interests: [] });
    api.collaborations.mockResolvedValue([
      { id: "c1", owner: "someone", owner_name: "Meera N", kind: "research", title: "Hindi sentiment dataset", description: "", category: "Research", looking_for: ["Python"], interest_count: 2, created_at: "" },
      { id: "c2", owner: "me", owner_name: "Me", kind: "research", title: "My own study", description: "", category: "Research", looking_for: [], interest_count: 0, created_at: "" },
    ]);
    api.search.mockResolvedValue({ count: 1234, page: 1, results: [WORK] });
    api.save.mockResolvedValue({ id: "p1", ...WORK, status: "to_read", notes: "", created_at: "" });
    api.explain.mockResolvedValue({ summary: "It uses satellite pictures to guess harvests.", mocked: false });
  });

  it("searches with the filters and shows each paper with its citations", async () => {
    renderResearch();
    fireEvent.change(await screen.findByLabelText("Topic, question or keywords"), { target: { value: "crop yield" } });
    fireEvent.click(screen.getByRole("button", { name: "Search" }));
    await waitFor(() => expect(api.search).toHaveBeenCalledWith({ q: "crop yield", oa: true, fromYear: null, page: 1 }));
    expect(await screen.findByText(/1,234 papers for/)).toBeInTheDocument();
    expect(screen.getByText("A. Rao, S. Iyer +3 more")).toBeInTheDocument();
    expect(screen.getByText(/Cited by 42/)).toBeInTheDocument();
    expect(screen.getByText("Open access")).toBeInTheDocument();
  });

  it("saves a paper to the reading list and has Jo explain it", async () => {
    renderResearch();
    fireEvent.click(await screen.findByRole("button", { name: "machine learning in agriculture" }));
    const card = (await screen.findByRole("heading", { name: /Crop yield prediction/ })).closest("article") as HTMLElement;
    fireEvent.click(within(card).getByRole("button", { name: "Save to reading list" }));
    await waitFor(() => expect(api.save).toHaveBeenCalledWith(WORK));
    expect(await within(card).findByRole("button", { name: "On your reading list" })).toBeDisabled();
    expect(screen.getByRole("tab", { name: /Reading list \(1\)/ })).toBeInTheDocument();

    fireEvent.click(within(card).getByRole("button", { name: "Explain simply" }));
    expect(await within(card).findByText("It uses satellite pictures to guess harvests.")).toBeInTheDocument();
    expect(api.explain).toHaveBeenCalledWith(WORK.title, WORK.abstract);
  });

  it("shows the server's message for an invalid ORCID iD", async () => {
    api.updateProfile.mockRejectedValue({ response: { status: 400, data: { orcid: ["bad"] } } });
    renderResearch();
    fireEvent.change(await screen.findByLabelText("ORCID iD"), { target: { value: "1234" } });
    fireEvent.click(screen.getByRole("button", { name: "Save profile" }));
    expect(await screen.findByText("That isn't a valid ORCID iD (0000-0000-0000-0000).")).toBeInTheDocument();
  });

  it("lists research collaborations and lets you join others' but not your own", async () => {
    renderResearch();
    const collab = (await screen.findByRole("heading", { name: "Research collaborations" })).closest(".MuiCard-root") as HTMLElement;
    expect(await within(collab).findByText("Hindi sentiment dataset")).toBeInTheDocument();
    expect(within(collab).getByText("Yours")).toBeInTheDocument();
    expect(within(collab).getAllByRole("button", { name: "I'm interested" })).toHaveLength(1);
    fireEvent.click(within(collab).getByRole("button", { name: "I'm interested" }));
    await waitFor(() => expect(api.joinCollaboration).toHaveBeenCalledWith("c1"));
    expect(await within(collab).findByText("You're in")).toBeInTheDocument();
  });
});
