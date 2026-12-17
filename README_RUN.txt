LIFEHUB - LOCAL PROJECT SETUP
================================

REQUIREMENTS
- Windows 10/11
- Python 3.10 or newer (Python 3.13.7 was used for the supplied setup)
- VS Code or another editor
- Internet connection for first-time pip dependency installation

RUN THE PROJECT
1. Extract this ZIP.
2. Open the extracted "lifehub" folder in VS Code.
3. Open a terminal in that folder.
4. Run: .\START_BACKEND.bat
   The script uses the Windows Python Launcher (py), installs requirements if needed,
   initializes the SQLite database, and starts Flask at http://127.0.0.1:5000.
5. Keep that terminal open. Open a SECOND terminal.
6. Run: .\START_FRONTEND.bat
   The frontend server starts at http://127.0.0.1:5500.
7. Open http://127.0.0.1:5500/ in Chrome.

MANUAL COMMANDS
Backend:
  py -m pip install -r requirements.txt
  py database.py
  py app.py

Frontend (second terminal):
  py -m http.server 5500 --bind 127.0.0.1 --directory frontend

ADMIN ACCOUNT
If you need to create a new administrator, stop the backend and run:
  py make_admin.py
Follow the prompts. Then restart START_BACKEND.bat.
Do not share administrator credentials.

CURRENT MODULES
- Homepage and navigation
- Registration, login, logout and user dashboard
- Education pages: courses, notes, exams, results and progress
- Shopping catalogue, product detail, cart and checkout
- SQLite user and order APIs
- My Orders and admin order/user pages
- Admin dashboard
- Career Growth resources and browser-saved checklist
- AI prompt workspace (copy-only; live AI model is NOT connected)
- Finance expense tracker (browser localStorage only)
- Services directory

IMPORTANT LIMITATIONS
- This is a local development/demo project, not a production-ready service.
- The AI page is a prompt workspace only. It does not call an AI model.
- Finance entries and career checklist are saved in the current browser only.
- The shopping catalogue contains demo-generated products; it is not a live retailer feed.
- Online payment options, if shown in the UI, are demonstrations only. No real payment is processed.
- Some education/admin management screens still use browser storage or sample data rather than
  complete database-backed CRUD. Course/product administration and enrolments are not yet fully
  integrated with SQLite.
- Do not use real customer/payment information. Before public deployment, add CSRF protection,
  secure production secrets/cookies, validation, rate limiting, backups, authorization review,
  and a real payment provider if required.

DATABASE
SQLite file: database/lifehub.db
To reset demo data, back up the database first. Do not delete it unless you intentionally want
to reset accounts and orders.

TROUBLESHOOTING
- Keep both terminal windows open.
- If port 5000 or 5500 is already in use, stop the other server or change the port consistently.
- If dependencies fail: py -m pip install -r requirements.txt
- If the browser shows an old page, press Ctrl+F5.
- Use 127.0.0.1 (not localhost) so the configured CORS origin matches.
