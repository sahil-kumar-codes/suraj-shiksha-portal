import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ContactBar } from "@/components/institute";

// The quick-contact bar is the only always-visible route to the institute on small
// screens, so both actions must point at the verified numbers.
describe("Sticky contact bar", () => {
  it("offers call and WhatsApp actions on the verified numbers", () => {
    render(<ContactBar />);

    const call = screen.getByRole("link", { name: /call now/i });
    const whatsapp = screen.getByRole("link", { name: /whatsapp/i });

    expect(call).toHaveAttribute("href", "tel:+918800646398");
    expect(whatsapp).toHaveAttribute("href", "https://wa.me/918800646398");
    expect(screen.getByRole("navigation", { name: /quick contact/i })).toBeInTheDocument();
  });
});
