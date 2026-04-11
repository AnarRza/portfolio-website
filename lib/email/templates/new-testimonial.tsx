/**
 * @file new-testimonial.tsx
 * @description Staff email when a visitor submits a testimonial for moderation.
 *
 * WHY: Same HTML pipeline as other transactional emails (no new dependencies).
 * HOW: `renderToStaticMarkup` with inline styles for dark-friendly layout.
 * ALTERNATIVES: `@react-email/components` (rejected: keep stack minimal).
 *
 * @dependencies react, react-dom/server
 * @sideEffects none (pure render)
 */

import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";

export type NewTestimonialEmailProps = {
  name: string;
  email: string;
  company?: string;
  position?: string;
  rating: number;
  text: string;
  id: string;
};

function NewTestimonialEmail(props: NewTestimonialEmailProps) {
  const { name, email, company, position, rating, text, id } = props;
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
                  New testimonial submission
                </h1>
                <p style={{ margin: "8px 0", fontSize: 13, opacity: 0.85 }}>
                  ID: {id} · Status: PENDING
                </p>
                <p style={{ margin: "8px 0" }}>
                  <strong>Name:</strong> {name}
                </p>
                <p style={{ margin: "8px 0" }}>
                  <strong>Email:</strong>{" "}
                  <a
                    href={`mailto:${email}`}
                    style={{ color: "#38bdf8", textDecoration: "underline" }}
                  >
                    {email}
                  </a>
                </p>
                {company ? (
                  <p style={{ margin: "8px 0" }}>
                    <strong>Company:</strong> {company}
                  </p>
                ) : null}
                {position ? (
                  <p style={{ margin: "8px 0" }}>
                    <strong>Role:</strong> {position}
                  </p>
                ) : null}
                <p style={{ margin: "8px 0" }}>
                  <strong>Rating:</strong> {rating} / 5
                </p>
                <h2 style={{ fontSize: 16, margin: "24px 0 8px" }}>Text</h2>
                <pre
                  style={{
                    whiteSpace: "pre-wrap",
                    fontFamily: "inherit",
                    background: "#1e293b",
                    padding: 16,
                    borderRadius: 8,
                    margin: 0,
                  }}
                >
                  {text}
                </pre>
              </td>
            </tr>
          </tbody>
        </table>
      </body>
    </html>
  );
}

export function renderNewTestimonialEmailHtml(
  props: NewTestimonialEmailProps,
): string {
  return `<!DOCTYPE html>${renderToStaticMarkup(<NewTestimonialEmail {...props} />)}`;
}
