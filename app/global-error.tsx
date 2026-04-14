"use client";

export default function GlobalError(props: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { reset } = props;
  return (
    <html lang="az">
      <body>
        <div>
          <h2>Xəta baş verdi</h2>
          <button type="button" onClick={() => reset()}>
            Yenidən cəhd et
          </button>
        </div>
      </body>
    </html>
  );
}
