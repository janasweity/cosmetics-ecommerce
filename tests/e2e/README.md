# E2E Tests (Playwright)

End-to-end tests for the GLAMOUR senior project. Covers the critical user
journeys that any examiner is likely to walk through during the demo:

| File | What it covers |
|---|---|
| `smoke.spec.ts` | Home, products, categories, login, signup, empty cart all render |
| `auth.spec.ts` | Signup, login, wrong password, logout |
| `checkout-gate.spec.ts` | Guests cannot reach checkout; cart survives login; returnTo redirect works |
| `wishlist-and-order.spec.ts` | Wishlist toggle persists; logged-in user can place an order |
| `profile.spec.ts` | Edit-profile modal updates the displayed name; /profile is gated |

## One-time setup

```powershell
npm install --save-dev @playwright/test
npx playwright install chromium
```

## Run the suite

The Playwright config auto-starts `npm run dev` if nothing is already on
port 3000.

```powershell
npm run test:e2e            # headless, prints pass/fail summary
npm run test:e2e:ui         # interactive UI mode — best for debugging
npm run test:e2e:report     # open the HTML report after a run
```

## Notes for the defense

- Each test creates a fresh user with a unique email (timestamp + random),
  so tests can be re-run without cleaning the database.
- Tests share a single dev server (`workers: 1`, `fullyParallel: false`)
  because the cart/wishlist live in localStorage and the dev DB is shared.
- Failed tests dump a trace, screenshot, and video under `test-results/`.
