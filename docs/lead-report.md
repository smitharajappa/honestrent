# Lead counts for a building (team only)

In Supabase, open **SQL Editor** and run:

```sql
select * from public.building_lead_counts order by interested_total desc;
```

It shows "I'm interested" taps per building: all time and the last 30 days. Counts only. Never send
a building a renter's email or any detail about them. The website's public key cannot read this.

# Checking a building's report

1. Open the table `building_reports` (status `pending`).
2. Email or phone the leasing office on a number you found yourself, and check each figure.
3. Copy the checked figures into `buildings` and `building_fees`. Set an approval rule only if they
   said yes or no; leave "Ask us" as not stated.
4. Set `buildings.self_reported_on` to today and the report's status to `accepted`.
