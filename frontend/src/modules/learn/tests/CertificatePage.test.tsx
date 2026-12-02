/** Public certificate page (ADR-031): verifiable, printable, shareable. */
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { Certificate } from "../api/learn";

const api = vi.hoisted(() => ({ certificate: vi.fn() }));
vi.mock("../api/learn", () => ({ learnApi: api }));

import { CertificatePage } from "../pages/CertificatePage";

const CERT: Certificate = {
  code: "K7QW2M9XRT",
  holder_name: "Meera Joseph",
  path: { slug: "git-github", title: "Git & GitHub", hours: 16, level: "beginner" },
  skills: ["Git", "GitHub"],
  projects: { approved: 2, total: 3 },
  issued_at: "2026-12-02T10:00:00Z",
};

function renderAt(code: string) {
  return render(
    <MemoryRouter initialEntries={[`/certificates/${code}`]}>
      <Routes>
        <Route path="/certificates/:code" element={<CertificatePage />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe("CertificatePage", () => {
  beforeEach(() => vi.clearAllMocks());

  it("shows who earned it, for what, and how to share it", async () => {
    api.certificate.mockResolvedValue(CERT);
    renderAt("K7QW2M9XRT");
    expect(await screen.findByRole("heading", { name: "Meera Joseph" })).toBeInTheDocument();
    expect(api.certificate).toHaveBeenCalledWith("K7QW2M9XRT");
    expect(screen.getByText("Git & GitHub")).toBeInTheDocument();
    expect(screen.getByText("Projects approved by a mentor: 2 of 3")).toBeInTheDocument();
    expect(screen.getByText(/Certificate ID K7QW2M9XRT/)).toBeInTheDocument();
    const linkedIn = screen.getByRole("link", { name: "Add to LinkedIn" }).getAttribute("href") ?? "";
    expect(linkedIn).toContain("https://www.linkedin.com/profile/add?");
    expect(linkedIn).toContain("certId=K7QW2M9XRT");
    expect(linkedIn).toContain("name=Git+%26+GitHub");
    expect(screen.getByRole("button", { name: "Print or save as PDF" })).toBeInTheDocument();
  });

  it("uses a neutral name until the learner adds theirs", async () => {
    api.certificate.mockResolvedValue({ ...CERT, holder_name: "" });
    renderAt("K7QW2M9XRT");
    expect(await screen.findByRole("heading", { name: "Bridgelyn learner" })).toBeInTheDocument();
  });

  it("says so when the ID is wrong", async () => {
    api.certificate.mockRejectedValue(new Error("404"));
    renderAt("NOPE");
    expect(await screen.findByText("We couldn't find a certificate with that ID.")).toBeInTheDocument();
  });
});
