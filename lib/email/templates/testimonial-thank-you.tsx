/**
 * @file testimonial-thank-you.tsx
 * @description Visitor thank-you email after submitting a testimonial.
 *
 * WHY: Confirms receipt and sets expectation about moderation.
 * HOW: Static HTML via `renderToStaticMarkup`.
 * ALTERNATIVES: Plain text only (rejected: brand parity with other emails).
 *
 * @dependencies react, react-dom/server
 * @sideEffects none (pure render)
 */

import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";

export type TestimonialThankYouEmailProps = {
  name: string;
};

function TestimonialThankYouEmail(props: TestimonialThankYouEmailProps) {
  const { name } = props;
  return (
    <html lang="en">
      <body
        style={{
          fontFamily: "system-ui, -apple-system, Segoe UI, sans-serif",
          background: "#0f172a",
          color: "#e2e8f0",
          padding: 24,
        }}
      >
        <table width="100%" cellPadding={0} cellSpacing={0} role="presentation">
          <tbody>
            <tr>
              <td>
                <h1 style={{ fontSize: 22, margin: "0 0 16px" }}>
                  Thanks, {name}
                </h1>
                <p style={{ margin: "12px 0", lineHeight: 1.6 }}>
                  We received your testimonial. After moderation it may appear on the
                  website. We appreciate you taking the time to share your experience.
                </p>
              </td>
            </tr>
          </tbody>
        </table>
      </body>
    </html>
  );
}

export function renderTestimonialThankYouEmailHtml(
  props: TestimonialThankYouEmailProps,
): string {
  return `<!DOCTYPE html>${renderToStaticMarkup(
    <TestimonialThankYouEmail {...props} />,
  )}`;
}
