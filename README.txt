Kawanga & Jacqueline — Simple Wedding RSVP (HTML/CSS/JS)

1) Run locally
   - Open index.html by double-clicking it.
   - Best option (recommended): run a tiny local server (avoids browser restrictions):

     Windows (PowerShell) in this folder:
       python -m http.server 8000
     Then open: http://localhost:8000

2) Add your own photos
   - Put images inside: assets/gallery/
   - In index.html, replace each gallery image src with:
       assets/gallery/yourPhoto.jpg

3) RSVP data
   - Each RSVP downloads a CSV immediately.
   - RSVPs are also stored in THIS browser (localStorage).
   - On the Thank You screen, click "Export all RSVPs" to download one CSV file.

4) Hosting later (no backend)
   - GitHub Pages, Netlify, Vercel, or any web hosting works.
   - Since this is static (no server), RSVPs will NOT automatically come to you.
     You have 3 easy options:
       A) Use a form service (Formspree / Netlify Forms).
       B) Use a Google Form or Google Apps Script endpoint.
       C) Keep the CSV-download approach (guests send the file to you).

If you want, tell me which option you prefer for collecting RSVPs online and I can wire it in.
