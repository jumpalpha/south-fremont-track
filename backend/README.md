# Turn on the team sheet

Until you do this, the site is a draft: each coach's changes stay on their own device. After this, every coach shares one Google Sheet. It takes about 10 minutes.

Use the Google account that should own the team's data. Plan to keep that account for years.

1. **Make the Sheet.** Go to sheets.new and name it "South Fremont Cougars Track Data".
2. **Paste the code.** In the Sheet, open Extensions, then Apps Script. Delete what is there, paste in everything from `Code.gs`, and click the save icon.
3. **Run setup.** Choose `setup` in the menu at the top and click Run. Google asks for permission: pick your account, click Advanced if you see a warning, then Allow. Setup makes the Data tab, a photo folder, the team code and one PIN for each coach. It also copies in the roster, meets, records and rankings.
4. **Publish it.** Click Deploy, then New deployment. Click the gear and choose Web app. Set "Execute as" to **Me** and "Who has access" to **Anyone**. Click Deploy and copy the Web app URL.
5. **Connect the site.** Open `config.js` in the site's folder, paste the URL between the quotes after `API_URL:`, and save it to GitHub. Open the site, choose Coach sign in, and enter a PIN.

## Codes and PINs

Reload the Sheet and a **Cougar Track** menu shows up next to Help. Use it to see the team code and PINs, add a coach, or remove one.

- Give each coach only their own PIN. Coaches can see paperwork, roll and sign-ups.
- Give athletes the team code. It lets them send a sign-up or an absence request.
- To change the team code, open Apps Script, then Project Settings, then Script properties, and edit `TEAM_CODE`.
- Never put a PIN, the team code or `INGEST_KEY` on the website or in GitHub.
- Too many wrong tries pauses new sign-ins for 15 minutes. Coaches who signed in within the last 6 hours keep working.

## If something is wrong

- **The roster is empty.** The site has to be published first, because setup copies the roster from it. In Apps Script, run `loadStartingData`.
- **You changed the code.** Click Deploy, then Manage deployments, then the pencil. Pick New version and click Deploy. The URL stays the same.
- **You want an older copy.** In the Sheet, open File, then Version history.
- Do not edit the Data tab by hand.

## For whoever runs the athletic.net helper

`?action=status` says if a refresh or a set of entries is waiting, without names. `queue` (reads waiting entries) and `ingest` (saves rankings, records, meets and sent notes) are POST actions that need `INGEST_KEY`. Meet details a coach typed are kept.
