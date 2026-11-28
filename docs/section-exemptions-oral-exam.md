# Allow speaking in one exam section (Section Exemptions)

Some sections expect behaviour that would otherwise count against the candidate, such as speaking during an oral answer. A **Section Exemption** turns specific checks off for the sections it names.

## How the starter does it

The exam has two sections, opened with `Proctor.startSection()`:

- `Multiple choice`
- `Oral response`, where the candidate answers out loud

To stop speech counting against the candidate in the oral section, create an exemption under **Settings → Section Exemptions** that names the label `Oral response` and the microphone checks to turn off.

Two things to know:

- **The label must match exactly.** A typo or a renamed section silently loses the exemption.
- **Exempted events are still kept.** Reviewers see them on the timeline marked as bypassed, and they don't count towards the trust score.

An exemption only removes checks the session's proctoring profile runs. It never adds one.

## Full reference

- [Section Exemptions](https://www.proctorsafe.eu/docs/integration#section-exemptions)
- [Mark custom events and manage sections](https://www.proctorsafe.eu/docs/integration#step-3-mark-custom-events-and-manage-sections)
