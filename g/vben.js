// May dich tu ban tieng Viet (dieukhoan.html, riengtu.html); ban tieng Viet la ban goc. vanban.js nap tep nay.
napVanBan({
  ve: "‹ Back to lobby",
  dieukhoan: "Terms of Use",
  riengtu: "Privacy Policy",
  may: "Machine translation. The Vietnamese version is the original and prevails.",
  hieuluc: "Effective date",
  cu: "The text below was updated and has no translation yet; only the Vietnamese original is shown.",
  dv_ten: "Operator",
  dv_diachi: "Address",
  dv_lienhe: "Contact",
  dv_maychu: "Server location",
  noi: {
    dieukhoan: `By using OmegaVI you agree to these terms. If you do not agree, do not play.
## 1. Who operates OmegaVI
OmegaVI is operated by whoever manages this site's server (the operator). When the operator publishes a name, address or contact channel, it appears at the top of this page. Until then, contact the operator through the person or channel that brought you here.
OmegaVI is an entertainment game played with virtual chips. These terms do not announce or claim any licence. Check for yourself whether this kind of game is allowed where you live.
## 2. For people aged 18 and over only
Before you enter the lobby, the site asks whether you are 18 or older. This is self-declared: the site checks no documents and does not verify age. If you are under 18, you may not play.
## 3. Chips and points are not money
- Chips and points are only for playing inside OmegaVI. They cannot be exchanged for money, cards or gifts of real value.
~- The site sells no chips, takes no deposits and pays no withdrawals.
- Points can be exchanged for chips. The rewards section offers only chips, avatar frames and titles used in the game.
~- Players cannot transfer chips or points to each other.
- Administrators can add or deduct an account's chips or points. Each time a reason must be recorded and it is logged.
- Winning here says nothing about gambling with real money.
## 4. Accounts
- You can try the games without an account. Progress then stays in your browser; clearing browser data erases it.
- Names are 3 to 20 characters, passwords at least 8. Others can see your name, so do not use your real name or phone number.
- When you register, the site shows a recovery code exactly once. If you forget your password, use it to set a new one: in the lobby, choose Menu, Log in, then Forgot password. An account without a code can create one under Menu, Password and account.
- A code works once, and stops working when you change your password or create another code. Anyone with the code can reset your password, so do not share it.
~- If you lose both your password and your recovery code, there is currently no way to get the account back.
- When many new accounts are being created, the site may ask for the code in a picture. If you cannot see it, press I can't see the picture and wait about a minute; no typing is needed. If you still cannot register, make contact as in section 1.
- Administrators can lock an account and must record a reason. A locked account is logged out and cannot log in again, so it cannot delete itself either. In that case make contact as in section 1.
- You can delete your account in the lobby: Menu, then Password and account. Chips, points and progress are permanently lost. What is kept is listed in the Privacy Policy.
## 5. Game results
- In Casino Live the server draws the results and holds the chips on the table. If a round is interrupted, the chips staked are returned.
~- In the other games, depending on how the server is set up, results are drawn at random in your browser and sent to the server for saving (the server cannot itself certify each such round), or are drawn by the server.
- Administrators can change the payout rate of some games. The rate set applies to everyone playing that game. A payout rate is an average over very many rounds, not a promise about the next one.
^- Exception in the DEV version: an account may have its own payout rate, and players currently using a deposit promotion may have a different payout rate in many games. You see your actual rate right below the rules of the game.
- Many games have computer-controlled opponents.
## 6. Events and gift codes
Each event may have its own dates, conditions, limit per person and number of places, stated in the event itself. Once places run out or it expires, it can no longer be claimed.
## 7. Play in moderation
~This version has no self-set betting limits, time limits or self-exclusion. If you find you are playing too much, take a break, or delete your account as in section 4.
^The DEV version has self-set limits on the My Games page (\`/toi\`): stake per round, amounts staked and lost per day, week and month, and minutes per day. Tightening applies at once; loosening or removing takes 7 days. You can also lock your own betting, from 24 hours to permanently; nobody can lift it early. A round already in progress can still be finished.
## 8. What you must not do
- Do not alter data sent to the server or use tools to get extra chips. The server records unusual signs for administrators to review; this does not by itself lock accounts or remove chips.
- Do not guess passwords, take over other people's accounts or try to stop the site from working.
- Do not choose names that are offensive or that impersonate others or an administrator.
- Do not buy or sell chips, points or accounts for money or anything of value.
## 9. Ownership
The software, images and sounds of OmegaVI belong to the operator or its licensors. You may use them to play for personal purposes, not copy them for business.
## 10. Suspension and changes
Administrators may close individual games, change or stop the whole site. New terms are posted on this page with a new effective date. Continuing to play after that date means you accept them; if you do not, stop playing and, if you wish, delete your account.
## 11. Liability
The site is provided as is, for entertainment. It may have errors, interruptions or loss of game data. Because chips and points have no money value, losing them creates no sum owed. Nothing here removes rights or duties that the law does not allow to be removed.
## 12. Governing law and complaints
The law of the place where the operator is established or resides applies, unless the law where you live requires otherwise. Send complaints to the operator first, as in section 1; the operator replies within the time the law requires. If it is not resolved, you may take it to a competent authority or court.
@dev
## DEV version only
This is a test build that opens only on the machine running it. Deposits, withdrawals, the shop and investment sections are for testing only, with no real money. This build has tools to rig cards and arrange results for testing, so results here do not represent the LIVE version.`,
    riengtu: `This page says what the OmegaVI software stores, where and for how long.
## 1. Who holds the data
Whoever manages this site's server (the operator) is responsible for the data. When the operator publishes a name, address, contact channel or server location, it appears at the top of this page. Until then, make contact through the person or channel that brought you here.
## 2. Stored in your browser
These items stay on your device until you clear this site's browser data:
- \`omegavi\`: wallet and progress when playing without an account.
- \`omegavi_tuoi\`: your answer to whether you are 18 or older. It is not sent to the server; no date of birth is asked.
- \`omegavi_lang\`, \`omegavi_muc\`, \`omegavi_dohoa\`: chosen language, stake level and graphics level.
- \`omegavi_sk\`: which events have been shown to you.
- \`omegavi_live\`: Casino Live tables you marked as favourite and last sat at.
- \`omegavi.van.*\`: number of rounds of Tai Xiu, Sicbo, Bau Cua and Xoc Dia played on this device.
- \`ov_tailai\`: which version the page has already reloaded itself for, to avoid reloading forever. Lost when the tab is closed.
~- \`ov_camket\`: only when the server holds the chips, commitments and receipts so you can check rounds.
## 3. Cookies
~Players have only one cookie: \`ov_choi\`, set when you register or log in, to keep you logged in for 30 days. Logging out deletes it.
The administration page has its own login cookie. OmegaVI sets no advertising or traffic-measurement cookies.
## 4. Stored on the server when you have an account
- Name, hashed password (the original is not stored), creation date and last use.
- Hashed recovery code (the original is not stored) and when it was created.
~- At registration, the wallet and progress in your browser are copied into the new account.
- Chips, points, spins, check-in streak, favourite games, settings, the round in progress and the last 20 rounds.
~- If the server holds the chips: also a ledger of each round and each change in chips.
- Gifts, codes and rewards claimed; daily totals staked, returned and rounds per game; balance adjustments by administrators.
- Login sessions with IP address, at most 10 per account.
- Unusual signs when saving the wallet, for administrators to review.
~OmegaVI does not ask for email, phone number, date of birth or card number.
The data is used to run the games, keep accounts, prevent password guessing and cheating, and fix errors.
## 5. IP addresses and logs
- The server uses IP addresses to block password guessing, recovery-code guessing and floods of requests, and to count new accounts from one network per day: if too many, a picture code is also asked. These counters are held in memory and lost when the server restarts.
- When many new accounts come from one network in a day, the server saves an alert containing that network address.
- The administration log records what administrators do, possibly with the names of players concerned, and when an account (by number) had its password reset or deleted itself. The software does not allow this log to be edited or deleted.
- This log also records the IP address of each login to the administration page under an administrator's name, including wrong passwords.
- When the page has an error, the browser sends the error message, its position in the code, the game name, browser type and operating system. No name or IP is stored in error reports; the server also filters out emails and number strings.
- The OmegaVI software does not record each page visit. The server or proxy provider may record visits under its own policy.
## 6. How long it is kept
- Login sessions: expire after 30 days. Expired entries, with IP, are removed the next time anyone logs in; logging out removes yours at once.
- Finished Casino Live bets: 30 days.
- When the server holds the chips: details of each round 30 days; the ledger of each change in chips is not deleted automatically.
- Error reports: 30 days from the last occurrence.
- Accounts, statistics, claimed gifts, unusual signs, alerts and the administration log: the software does not yet delete these over time, so they are kept as long as the operator keeps the database.
- Backups: the operator may turn on automatic backups or copy by hand, including to a second location. Old automatic copies are gradually removed; manual copies stay until the operator deletes them.
## 7. When you delete your account
Go to Menu, then Password and account, and type your password to delete. If you still have chips or bets at a Casino Live table, bring them back to your wallet first.
- Deleted at once: the account's name, password and recovery code, wallet, progress, recent rounds and all login sessions with IP.
- Kept, linked to a number instead of the name: creation date, last use, statistics, claimed gifts, balance adjustment history and unusual signs.
- Also kept under that number: Casino Live bets and, when the server holds the chips, details of each round, both until their 30 days end; and the ledger of each change in chips.
- The old name may remain in the administration log, alerts and earlier backups.
- Data in your browser is not deleted with it. Delete it in your browser settings.
## 8. Who sees the data
- Other players see your name, chips, avatar, frame and title if you are on the leaderboard, and your name and bets when you sit at a Casino Live table.
- Administrators can see your account, balance, recent rounds and records, according to their role. They cannot see your password.
- The software sends no player data to advertising companies or measurement services. If external alerts are turned on, the message contains only the alert type, no name or IP.
- Partner advertisements, if any, are served from this server itself. The server keeps only daily totals of views and clicks. Clicking one takes you to the partner's site, under its policy.
- The operator may have to provide data when a competent authority requires it by law.
## 9. Your rights
You can change your password and delete your account in the lobby. To see, correct, get a copy of or delete the rest, make contact as in section 1; the operator replies within the time the law requires. The administration log cannot be edited or deleted. The law where you live may give you further rights, including complaining to a data protection authority; this policy does not remove them.
## 10. Security, minors and changes
No system is completely secure. Use a password only for this site. The site is not for people under 18; if you know someone under 18 is using it, report it as in section 1. A new policy is posted on this page with a new effective date.
@dev
## DEV version only
This test build also stores:
- Cookies \`ov_choi_dev\` (login) and \`ov_may_dev\` (a random number to spot many accounts on one device): 30 days for the first, one year for the second. Device and network fingerprints are stored hashed and kept 30 days.
- The network fingerprint from registration, hashed, is kept until the account is deleted. After that, a hash of the old name remains.
- \`ov_camket\` in the browser: commitments and receipts for rounds drawn by the server.
- \`ov_nhacgio\` in the browser: which play-time reminders were already shown.
- Phone number if you enter one; support tickets; referral links; test orders for deposits, withdrawals, purchases and investment; limits you set; the ledger of rounds.
- When you claim or try to claim a deposit promotion: a hashed device fingerprint, the promotions claimed and any promotion abuse warnings, kept for one year. If a phone number is verified for a promotion, only its hash and last three digits are stored.
Deleting the account deletes the phone number you entered and the device fingerprint, unless you claimed or tried to claim a deposit promotion: then the hash of the device (and of a verified number) is kept for up to one year, without your name, so promotions cannot be claimed again on the same device. Support tickets and test orders are kept.`,
  },
});
