# Switching on email alerts

Ships with the 2.6.0 site release: the database exists, the sending domain is added, and `deploy-site.yml` builds the page and deploys the worker. Needs the repo secret `RESEND_API_KEY` and a Cloudflare token allowed to edit Workers, D1 and Worker routes. Test one real sign-up, confirm, send, renew and delete after the release, before announcing.

## Needed first
1. Owner: a sending account (Resend) with the getlanternhire.com domain verified, and access to create the Cloudflare D1 database and worker.
2. Add the privacy policy section below, and change "asks for no email address" in the store text and site pages to say email is asked only for optional alerts.
3. Test one real sign-up, confirm, weekly send, renew and delete before announcing anything.

## Privacy policy section to add
Email alerts are optional. If you sign up, we keep your email address, the job titles, countries and company job pages you chose, and whether you want visa rule news. We use them only to send those emails. We never receive your resume. Your details are deleted 30 days after you confirm unless you renew, or at once when you use the delete link in any email. An email delivery provider and our hosting provider process the data to send the messages. Contact: hello@getlanternhire.com.

## Job pages
Alerts read only the company job pages a user names (Greenhouse, Lever, Ashby, Workable public feeds) and send titles with links back to the employer. The vendors document these feeds as public; we found no statement about reuse by third parties, so keep it to user-named companies and remove any company that asks. A general list of companies (`BOARDS`) stays empty.
