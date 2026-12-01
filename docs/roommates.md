# Roommates (first version)

## What renters can do

1. Sign in (required, free; no password).
2. Create a profile: nickname, city, budget, move-in date, languages, interests, sleep,
   cleaning, guests, smoking, pets, study habits, a short note, the kind of room they want
   (**private room in a shared home**, **share a room with one more person**, or both), up to 3
   apartment communities they are looking at, and optionally their gender with a sharing
   preference (**anyone**, or **only people of my own gender**).
3. See people in the same city, best fit first, with reasons ("Both night owls", "Budgets
   within $10"). Seeing matches and asking for an introduction come with a Month or Season pass,
   which the database checks too (the demo checkout gives one free). Creating a profile, answering an introduction and
   chatting are always free. See `docs/payments-demo.md`.
   Matches only include people who want a kind of room in common and whose sharing preference is
   met in both directions. Picking the same community adds to the score ("Also looking at Camden
   Legacy Park"). A building page says "N renters are looking for a roommate here" only when at
   least 3 real people picked it (sample profiles are never counted).
4. Ask for an introduction. The other person accepts or declines. **Chat opens only after both
   accept.**
5. Chat about renting a place together. Report or block anyone from inside the chat.

## Rules the system enforces (in the database, not only the page)

- Other renters never see your account id or email, only the profile fields above.
- A renter cannot set their own verified date, create a profile for someone else, accept their
  own request, read someone else's chat, or message someone who blocked them.
- Messages: 1 to 500 characters, no links, email addresses, phone numbers or payment words
  (Zelle, Venmo, wire, gift card, crypto...), 40 messages an hour. The page checks the same
  rules first so the renter gets a clear message.
- Deleting an account removes the profile, introductions and chats with it.

## What we deliberately do not have

- No field, filter or ranking for race, ethnicity, religion, nationality, family status or
  disability. Matching uses habits, budget, move-in date, interests, room type, the
  communities picked and the gender sharing preference.
- Gender is used only to apply a sharing preference. It is never shown to other renters: the
  directory view leaves out people whose preference doesn't fit, in either direction. This is a
  sensitive area (fair housing). Have a housing lawyer review it before real launch. Free text
  that rules people out by who they are is rejected. If you ever want a "background" field, get
  fair housing advice first.
- No ID scan is ever stored.

## Verified tag (for now)

Only the team can set it, and only on sample profiles for the demo. To mark a real person after
you have checked them yourself (SQL editor):

```sql
update public.roommate_profiles set verified_at = now() where nickname = 'Name' and not demo;
```

Later an ID-check vendor (a new service: ask first) would set it and send back only
"verified" and a date.

## Sample profiles

`supabase/seed-roommates-demo.sql` adds 8 made-up people in Richardson, Plano and Dallas, labelled
"Sample profile", some with the verified tag. A sample profile accepts an introduction at once so
the chat can be tried; nobody replies. The Matches tab also has three made-up examples (about 90%, about 50%
and 0%) that explain how a percentage works. The "Load data into Supabase" workflow loads them.

## Reports

```sql
select r.created_at, a.nickname as reporter, b.nickname as reported, r.reason, r.note
from public.roommate_reports r
join public.roommate_profiles a on a.id = r.reporter
join public.roommate_profiles b on b.id = r.reported
order by r.created_at desc;
```

Remove a profile: `delete from public.roommate_profiles where nickname = 'Name' and not demo;`

## AI helper (Gemini, demo only)

Two small jobs. It never decides who matches whom: the score is fixed points in `lib/roommates.ts`.

| Job                                 | What is sent to Google                                                                                                                                                                                                                                    | What comes back                                                                                                      |
| ----------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Fill in the form from a description | The made-up text, after our checks (no contact details, no "my name is")                                                                                                                                                                                  | Only answers from our own lists. Never a name, language, gender or a preference about people. The renter checks them |
| Questions to ask each other         | Six habits each, as "Person A" and "Person B". No name, note, city, language, budget, date or gender. Only with a sample profile, and only after the renter reads this and ticks "18 or older, my profile is made up". Before that, our own list is shown | Up to 3 questions, filtered for off-limits topics. Without AI we use our own list                                    |

- **Model:** `gemini-3.5-flash-lite` through the Interactions API with `store: false`. Change it with
  `GEMINI_MODEL`.
- **Free tier terms** (read 12/1/2026 at https://aistudio.google.com/docs/terms): Google may use what is
  sent to improve its products, people may read it, and "Do not submit sensitive, confidential, or
  personal information to the Unpaid Services." Users must be 18 or older, the free tier can't serve
  people in the EEA, UK or Switzerland, and the terms say the services are for professional or
  business purposes, not consumer use. Get legal advice before real renters use it.
- **So:** off unless the site is in demo mode, off for visitors in those countries, and the renter
  ticks "18 or older, made-up text". With billing on, set `GEMINI_TIER=paid` to lift the first two.
  Paid price then: $0.30 in and $2.50 out per million tokens.
- **Limits:** 10 tries an hour per person, 8 seconds, short answers. Words are never logged.

### Turn it on

1. Make a key at https://aistudio.google.com/apikey. Restrict it to the Gemini API.
2. Vercel: Settings, Environment Variables, `GEMINI_API_KEY`, for Production and Preview. Never put
   `NEXT_PUBLIC_` in front, and never paste it in chat or a file that git tracks.
3. Redeploy. Locally, add the same line to `.env.local`. Without a key the helper is hidden.

## Languages are shown, not scored (12/1/2026)

They could stand in for national origin. The example people also have neutral names now: the one
shown as "no match" used to have a Chinese name and speak only Mandarin.

## Not built yet

ID-check vendor, stronger chat moderation (an AI check would be a new service), email alerts for
new matches, photos.
