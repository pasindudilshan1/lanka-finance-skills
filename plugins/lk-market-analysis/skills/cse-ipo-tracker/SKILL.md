---
name: cse-ipo-tracker
description: Track CSE new listings, IPO-related notices, listing announcements, admission dates, offer details, and related circulars via getNewListingsRelatedNoticesAnnouncements and official CSE notices.
---

# CSE IPO Tracker

Fetch:

```bash
node scripts/cse-client.mjs getNewListingsRelatedNoticesAnnouncements
```

Cross-check against official CSE notice PDFs or issuer announcements. Report issuer, security, listing board, dates, and source links. Avoid summarizing offer terms without the prospectus or official notice.
