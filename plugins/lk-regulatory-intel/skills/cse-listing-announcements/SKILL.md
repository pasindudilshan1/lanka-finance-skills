---
name: cse-listing-announcements
description: Retrieve CSE company disclosures, listing-rule announcements, buy-in-board notices, and approved announcements using official CSE pages and unofficial approvedAnnouncement or getBuyInBoardAnnouncements endpoints.
---

# CSE Listing Announcements

Fetch:

```bash
node scripts/cse-client.mjs approvedAnnouncement
node scripts/cse-client.mjs getBuyInBoardAnnouncements
```

Use the CSE announcement or PDF as the authority. Report company, symbol, announcement type, date/time, board, and direct document link where available.
