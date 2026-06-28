import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import EventLinkChips from "@/components/EventLinkChips";

describe("EventLinkChips", () => {
  it("renders nothing when both links are empty", () => {
    const { container } = render(
      <EventLinkChips website_link={null} spotify_link="" />,
    );

    expect(container).toBeEmptyDOMElement();
  });

  it("renders tickets chip with external link attributes", () => {
    render(
      <EventLinkChips
        website_link="https://example.com/event"
        spotify_link={null}
      />,
    );

    const link = screen.getByRole("link", {
      name: "Open tickets link (opens in new tab)",
    });
    expect(link).toHaveAttribute("href", "https://example.com/event");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
    expect(screen.getByText("Tickets")).toBeInTheDocument();
    expect(screen.queryByText("Spotify")).not.toBeInTheDocument();
  });

  it("renders both chips when both links are present", () => {
    const { container } = render(
      <EventLinkChips
        website_link="https://example.com/event"
        spotify_link="https://open.spotify.com/artist/example"
      />,
    );

    const links = container.querySelectorAll("a");
    expect(links).toHaveLength(2);
    expect(links[0]).toHaveAttribute("href", "https://example.com/event");
    expect(links[1]).toHaveAttribute(
      "href",
      "https://open.spotify.com/artist/example",
    );
  });
});
