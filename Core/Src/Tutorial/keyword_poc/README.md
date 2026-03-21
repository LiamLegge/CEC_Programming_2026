Keyword Voice + Verification POC

What this includes
- Browser voice-to-text capture for EN/FR using SpeechRecognition, with live words while speaking.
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
- Correct when the minimum required concept groups are matched for each question.
- Current minimums: Q1 = 2/3 groups, Q2 = 3/3, Q3 = 3/3.
- Pass threshold is 75%.
- With 3 questions, pass requires 3/3.

Microphone permission behavior
- Browsers remember microphone permission per site origin.
- If you open the file directly with file://, many browsers will prompt often.
- To reduce prompts, run this page from localhost or HTTPS and set site mic permission to Allow.

Where to adjust tolerance and keywords
- Browser demo: edit minMatches and groups in index.html under the RULES array.
- Python verifier: edit min_groups_to_pass and required_groups in keyword_verifier.py under RULES.
- Pass/fail threshold: edit PASS_THRESHOLD in index.html and pass_threshold in score_session in keyword_verifier.py.

Integration note
- Frontend can keep voice capture in browser.
- Backend can call keyword_verifier.py functions:
  - verify_answer(question_id, language, answer_text)
  - score_session(answers, pass_threshold=0.75)
