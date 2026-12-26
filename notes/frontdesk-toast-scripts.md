# Front Desk toasts: Esther scripts for Atlas to voice

Voiceless today. Each toast already looks for its recording at the path below (version stamp added by the code, ?v=6). No file means no play button and nothing breaks. When the file lands, the toast plays it, and hides 15 seconds after the voice ends unless touched.

Render in Esther's voice at natural speed (1.0). Wording is exact, no changes.

| id | file to drop in /assets/tips/ | exact wording |
|---|---|---|
| msf:cc (Command tab) | msf-cc.mp3 | Command shows who is watching, typing and waiting on you. Answer fast and a homeowner may sign with you, not the next adjuster. Who needs you first? |
| msf:people (Prospects tab) | msf-people.mp3 | Prospects left a name or number. They raised a hand, so a quick call may turn one into a signed claim. Who will you call first? |
| msf:live (Live tab) | msf-live.mp3 | Live shows who is on your pages right now. Reach out while they look and you may win the claim before anyone else calls. Who is looking now? |
| msf:clients (Clients tab) | msf-clients.mp3 | Clients have booked and have a claim folder. Everything sits in one place, so nothing slips and the claim keeps moving toward paid. Who is next? |
| msf:email (Email tab) | msf-email.mp3 | Email catches the carrier mail that matters. A fast answer to a supplement request can mean more money on the claim. What is waiting for you? |
| msf:met (Met tab) | msf-met.mp3 | Met keeps everyone you meet in person. Add them once, and a handshake today may become a signed claim later. Who did you meet this week? |
| ccduty:1 (On duty / Off duty switch) | ccduty-1.mp3 | On duty, a visitor who starts typing opens straight to you. Off duty, Esther handles them. A live answer may win a homeowner on the spot. Ready? |
| cccalls:1 (Taking calls / Calls off switch) | cccalls-1.mp3 | This tells homeowners whether you take calls. On shows the Call button, off lets them leave a message. A call you answer may be a claim you sign. Ready? |

Where the wording lives: assets/ct-tipsdata.js (keys above). If the wording changes, change it there and re-render the clip.
