Verification Pack (Prompt + Voice Answer Validation)

Purpose
- Isolated artifact for the teammate responsible for prompting and verification.
- No backend or frontend integration code changes required.
- Challenge-safe mode: keyword-based verification only (no external model required).

Files
- regulations_rubric.json
  - Canonical 3-question set.
  - EN/FR prompts and references.
  - Required concepts and variant terms.
- gold_answers.json
  - Labeled EN/FR sample answers for keyword-verifier quality checks.

How to use now
1. Use regulations_rubric.json as your source of truth for question wording and grading rules.
2. Use gold_answers.json to evaluate grading behavior manually or with a small script.
3. During integration, map your verifier response to:
   - is_correct
   - reason
   - confidence
   - detected_language

Keyword verifier rule
1. Normalize answer text (case, punctuation, whitespace).
2. Match answer against required_concepts and acceptable_variants for answer language.
3. Mark correct only if every required concept group is matched.

Suggested acceptance checks
1. Run all gold cases and compute accuracy.
2. Review all false positives first (high risk in safety training).
3. Verify bilingual parity (EN and FR should be similarly accurate).

Exam policy included
- No partial credit.
- No retries.
- Pass threshold 75%.
- POC has 3 questions.

POC scoring note
- With 3 questions and 75% threshold, trainee must get 3/3 to pass.

Attribution
- This verification pack was produced with team-led requirements and targeted AI assistance.
- AI helped draft initial rubric/keyword structures and sample cases; the team then reviewed and adjusted wording, constraints, and integration expectations for the project.
