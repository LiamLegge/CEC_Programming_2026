Keyword Voice + Verification POC

What this includes
- Browser voice-to-text capture for EN/FR using SpeechRecognition.
- Three fixed regulation questions for your proof of concept.
- Keyword-only verifier (no external model).
- No partial scoring, no retries, final score at end.

Files
- index.html: Standalone browser demo with voice capture and keyword scoring.
- keyword_verifier.py: Reusable Python keyword verifier for the same 3 rules.

How to run
1. Open index.html in a Chromium-based browser (Edge or Chrome).
2. Choose language (EN/FR).
3. Mark photo captured, then type or use voice.
4. Submit after question 3 to get final score.

Scoring policy
- Correct only if all required concept groups are matched.
- Pass threshold is 75%.
- With 3 questions, pass requires 3/3.

Integration note
- Frontend can keep voice capture in browser.
- Backend can call keyword_verifier.py functions:
  - verify_answer(question_id, language, answer_text)
  - score_session(answers, pass_threshold=0.75)
