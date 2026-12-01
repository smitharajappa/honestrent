# Passes and the demo checkout

## Strategy (12/1/2026)

| Pass   | Days | Price  | Per day | Kept, US card | Kept, foreign card |
| ------ | ---- | ------ | ------- | ------------- | ------------------ |
| Week   | 7    | $6.99  | $1.00   | $6.49         | $6.38              |
| Month  | 30   | $14.99 | $0.50   | $14.25        | $14.03             |
| Season | 90   | $24.99 | $0.28   | $23.96        | $23.59             |

- **Each pass has its own features (changed 12/1/2026).** They were the same in every pass, so nothing
  but days set them apart.

  |                             | Week | Month | Season |
  | --------------------------- | ---- | ----- | ------ |
  | Places with drive times     | 2    | 5     | 5      |
  | Homes in the report         | 3    | 6     | 6      |
  | Roommate matches and intros | no   | yes   | yes    |

- **The extras are locked in the demo too.** The demo checkout gives a pass free, so the locked, buy,
  unlocked flow can be shown. `NEXT_PUBLIC_DEMO_MODE` no longer opens Plus.
- **Where each lock is:** drive times on our server; roommates on our server and in the database
  (`has_roommate_pass()`); the report on the page only, because every fact in it is free on the building
  pages. The number of places is counted on the device, where places are kept.
- **Moving up from Week** starts now and adds the Week days that were left. Other passes queue.
- **Why 90 days:** Ana (DESIGN.md) starts six weeks before she arrives. The old longest pass, 28
  days, ended before she landed.
- **Why these prices:** SpareRoom lists about $14 to $15 for a week and $28 to $30 for four weeks
  (its [listing options](https://www.spareroom.com/content/placeditadvert/listing-options/) and
  [help page](https://www.spareroom.com/content/info-faq/early-bird-explained/), read in a search
  summary only on 12/1/2026, and the two pages differ). We are new and have fewer people, so about
  half. A Month costs less than one typical $50 application fee.
- **Kept** is after Stripe's 2.9% + 30 cents, plus 1.5% for a foreign card
  ([pricing](https://stripe.com/pricing)), before tax, refunds and currency conversion. Check
  again before payments start.
- **What people pay for:** up to four extras. Drive times to 5 places of their own, seeing roommate
  matches, asking for introductions, and a printable shortlist report. The report and drive times are
  worth something to a renter who wants no roommate.
- **No roommate sale without roommates:** the page shows how many real people are looking, by city (3 or
  more only), and says not to buy for roommates where there are none.
- **No "Most popular" badge.** Nobody has bought a pass. Month says "Recommended", which is our view.
- **Not sold until built:** price-drop alerts and synced saves.
- **Still a guess.** The waitlist records which pass each person would choose. Waitlist answers
  from before 12/1/2026 were about the old prices: the old ids (`browse`, `tour`, `apply`,
  `move_in`) keep them apart. The daily view and join counts are not split by price, so count
  from the day this goes live. PRD kill rule: if under 5% of renters who see the offer join the
  waitlist, drop the passes.

|                                                      | Free              | With Month or Season |
| ---------------------------------------------------- | ----------------- | -------------------- |
| Make a roommate profile                              | yes               | yes                  |
| See how many people are in your city                 | yes               | yes                  |
| See matches and percentages, ask for an introduction |                   | yes                  |
| Answer an introduction someone sent you              | yes               | yes                  |
| Chat after you both accept                           | yes (both people) | yes                  |

Free profiles keep supply growing. Free answering and chatting means a paying person never hits a
wall on the other side.

Stored ids are `week`, `month` and `season`. The old ids can't be bought any more, but anyone who
has one keeps it, with every feature, until it ends. Prices live in `lib/plus.ts`; lengths are also
in the database function `buy_demo_pass()`. Change both together.

## The demo checkout (no real payment)

`/plus/checkout?pass=month` shows Review, Pay and Done. It shows a made-up test card
(4242 4242 4242 4242) that can't be edited, and never reads real card details. "Pay" calls the
database function `buy_demo_pass()`, which adds a pass to the signed-in account with source
`demo`. Passes stack: a new one starts when the last one ends, except moving up from Week. Limits: 5 demo purchases a
day per person.

Where the pass shows: the profile menu ("My pass", days left), the Account page, the Plus page.

The extras are locked without a pass, in the demo as well. Buy one in the demo checkout to unlock them.

## Switching to real payments later (Stripe)

Needs your approval (new service), a tax check and a lawyer's look. Then:

1. Turn the demo off: `update public.app_settings set value = 'off' where key = 'demo_payments';`
   (or drop `buy_demo_pass`). From then on the demo "Pay" button fails with a clear message.
2. Replace the "Pay" step with a Stripe Checkout page. Keep Review and Done as they are.
3. A Stripe webhook (server only) inserts the pass with source `stripe`. Never trust the
   browser for this. `plus_passes` still has no insert policy for renters.
4. Keep "One payment, no auto-renew" wording, and add a receipt email and a refund rule.

## Chat checks (no new service)

The app and the database both refuse links, emails, phone numbers, payment apps, chat apps
(WhatsApp, Telegram, WeChat, Snapchat, Instagram), look-alike tricks ("z e l l e", "d0t com",
"name at gmail"), and, in the app, common scam wording ("send the deposit first", "I'm abroad",
cashier's check). The same message can't be sent again within the last 3. Introduction
requests: 10 an hour per person. Email alerts for new matches are not built: they need an email
service (ask first).
