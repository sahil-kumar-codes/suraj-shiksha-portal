<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Keep the shared institute header and footer in the root layout; content pages use TanStack leaf routes so navigation and page metadata remain independent.
- Keep Study Kit category and class/stream/subject selection rules in the browser-safe study-kit module, with focused tests; this prevents category pages from diverging.
- Publish only user-supplied PDF resources and verified achievements/reviews; render honest empty states until real content is provided.
- Centralize semantic presentation tokens and responsive layouts in the global stylesheet; use Libre Baskerville as the academic serif interpretation and DM Sans for legible interface text.
- Keep restored institute philosophy copy in a shared browser-safe content module; this preserves the supplied wording across pages without coupling it to selection logic.
- Animate the Study Kit orbit and counter-rotate labels together in CSS, with reduced-motion support and hover/focus pausing; this keeps the stationary center and category links readable without scroll listeners.
- Keep admin routes under the authenticated layout and verify the separate database admin role for every privileged operation; sign-in alone never grants institute access.
- Bootstrap the initial owner role only after verified email confirmation using the app-owned Auth lifecycle trigger; never allow the browser to assign roles.
- Resolve admin usernames privately through profiles in the server sign-in function, authenticate passwords through Cloud Auth, and verify the admin role before returning session tokens; never store or compare passwords in project code.
- Validate public requests and feedback on the server and retain question snapshots with responses; later question edits must not alter historical answers.
- Keep PDF objects private with public read policies only for published resource rows and short-lived signed download links; workspace policy blocks public buckets.
- Use top-level feedback and auth routes with independent metadata; subdomains serve the same app and select their destination by hostname only after domain setup.
- Gate members-only PDFs in storage policies via the has_class_access database function; class memberships are activated only by admins after manual UPI verification, and prices/coupons are recomputed on the server.
- Share identity-scoped membership queries and class/stream/expiry access helpers across PDF badges and purchase offers; upper-class purchases, renewals and storage authorization match the exact stream, never the editable profile alone.
- Keep the public Study Kit catalogue limited to descriptive fields; return file paths only through RLS-authorized resource rows so membership checks protect private PDFs.
