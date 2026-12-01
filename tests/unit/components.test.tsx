import { render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { Gauge } from "lucide-react";
import { describe, expect, it, vi } from "vitest";
import en from "@/lib/i18n/messages/en.json";
import { EmptyState } from "@/components/ui/empty-state";
import { ProgressBar } from "@/components/ui/progress-bar";
import { StatusBadge } from "@/components/ui/status-badge";

vi.mock("next/navigation", () => ({ usePathname: () => "/dashboard" }));

describe("ui primitives", () => {
  it("StatusBadge always shows a word, not just colour", () => {
    render(<StatusBadge tone="danger">Offline</StatusBadge>);
    expect(screen.getByText("Offline")).toBeInTheDocument();
  });

  it("ProgressBar exposes a clamped accessible value", () => {
    render(<ProgressBar value={140} label="Track progress" />);
    const bar = screen.getByRole("progressbar", { name: "Track progress" });
    expect(bar).toHaveAttribute("aria-valuenow", "100");
  });

  it("EmptyState renders title and description", () => {
    render(<EmptyState icon={Gauge} title="No progress yet" description="Complete a lesson." />);
    expect(screen.getByText("No progress yet")).toBeInTheDocument();
    expect(screen.getByText("Complete a lesson.")).toBeInTheDocument();
  });
});

describe("NavLink", () => {
  it("links available sections and marks the current page", async () => {
    const { NavLink } = await import("@/components/layout/nav-link");
    render(
      <NextIntlClientProvider locale="en" messages={en}>
        <NavLink navKey="dashboard" />
      </NextIntlClientProvider>,
    );
    const link = screen.getByRole("link", { name: "Dashboard" });
    expect(link).toHaveAttribute("href", "/dashboard");
    expect(link).toHaveAttribute("aria-current", "page");
  });

  it("renders unbuilt sections as labelled text, never a dead link", async () => {
    const { NavLink } = await import("@/components/layout/nav-link");
    render(
      <NextIntlClientProvider locale="en" messages={en}>
        <NavLink navKey="projects" />
      </NextIntlClientProvider>,
    );
    expect(screen.queryByRole("link", { name: /Projects/ })).not.toBeInTheDocument();
    expect(screen.getByText("Projects")).toBeInTheDocument();
    expect(screen.getByText("Soon")).toBeInTheDocument();
  });
});
