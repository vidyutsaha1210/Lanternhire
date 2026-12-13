# Beta smoke test (for a human, clean Chrome profile)
Do this on the 1.7.4 zip loaded as an unpacked extension, then on the store version after release. Use synthetic documents only. Do not apply to real jobs. Mark each line pass or fail and note the page address.

1. Create a new Chrome profile. Load the 1.7.4 zip unpacked (chrome://extensions, Developer mode). The version must read 1.7.4.
2. Check the permissions shown. They must be: read the page you click on, run scripts on it, storage, alarms, and the three job-board addresses. Nothing about browsing history or all sites.
3. Open a real Greenhouse job, a Lever job and an Ashby job. Click the icon. The result must never say "Looks active" unless it says the company's own page confirmed it. Read the evidence text; it should say what was and was not verified.
4. Open an ordinary job-board page and a non-job page. Expect "Recently posted, verification incomplete" or "No job found".
5. Add a synthetic resume (PDF and DOCX). The score is titled "Resume clarity checklist" and says it is not a prediction. Open DevTools, Network tab: no request may carry resume text.
6. Open a job in three countries (for example US, UK, Finland). Sponsor wording must say "found in the list" or "not found", never a promise.
7. Save a job, set a reminder date, remove it, save again. Check it appears once. Close and reopen Chrome: it must still be there.
8. Autofill on a test form you control: it must fill name, email, phone, links; never password, file or submit. It must not press Submit.
9. Turn off the network and open the popup. It must show a clear message, not a blank screen.
10. Press Tab through the popup with the keyboard. Every stop shows a ring. Run a screen reader on the first screen if you can.
11. Use "Erase all my saved data", then reopen. Everything saved is gone.
12. Remove the extension and confirm Chrome offers to clear its data.
Report: Chrome version, operating system, step number, what you saw, a screenshot with no personal information.
