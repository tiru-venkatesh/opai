# Bug-fix notes: sign-in and internship lag

## Internship backend lag
1. faculty_search.py: the first "find professors" request embedded the whole faculty CSV inside the request while
   holding a lock, so that click and every search queued behind it stalled. The index now builds once in a background
   thread (started at boot from main.py); searches use BM25 until it is ready, then add the vector score.
   Also fixed: vectors built by the fallback hash embedder were compared against model vectors (silently 0 score);
   now only compared when the embedder tag matches, and rebuilt once if the real model finishes loading later.
   Cosine uses a precomputed normalised matrix (numpy when available).
2. opportunities_api.py:
   - _has() recompiled regexes for every pool entry and was called 3x per tag; now cached and called once per tag.
   - _visible_opps() loaded every shared feed row; now ordered and capped (MAX_VISIBLE_OPPS = 300).
   - _find_dups() loaded every opportunity on each intake; now queries only candidate rows.
   - reports(): one query per application for its latest event (N+1); now one grouped query.

## Sign-in
1. login.html / signup.html: password accounts were sent into the app with an unverified email. The API requires a
   verified email, so every call returned 401 and the page bounced back to login. Now a verification email is sent,
   the user is signed out with a clear message, and login of an unverified account re-sends the link.
2. login.html / signup.html: auto-skip ("already signed in") only for verified users, and stops after 2 bounces in
   30 seconds instead of looping forever.
3. main.py dev_login: two pages creating the same new account at once hit the unique email index and one got a 500
   ("could not open your workspace"). Now the loser reuses the winner's row.
4. auth_guard.py: unverified-email now returns its own message; fixed _fetch_keys return annotation.
