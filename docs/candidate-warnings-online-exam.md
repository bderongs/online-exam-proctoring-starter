# Show candidates in-exam warnings

ProctorSafe can show the candidate a short, non-accusatory banner when it notices a recurring issue, such as their face leaving the camera frame or repeatedly looking away. A nudge often lets the candidate correct it before it is flagged for review.

## How the starter does it

No code: warnings are configured per account under **Settings → Candidate Warnings**, and are off by default. Switch them on there and take the exam again. The banner is never modal, and each warning shown arrives in the page's event callback as `CANDIDATE_WARNING_SHOWN`, which the starter's live event list displays.

Warnings about answers that may not have come from the candidate (pasted text, software typing) stay off even when warnings are on, because telling a candidate what was noticed also tells someone cheating which method to stop using. Switch on only those that suit your exams.

## Full reference

- [Candidate in-session warnings](https://www.proctorsafe.eu/docs/integration#candidate-in-session-warnings)
