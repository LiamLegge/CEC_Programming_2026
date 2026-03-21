import re
import unicodedata
from dataclasses import dataclass
from typing import Dict, List

# AI-assisted note: the rule-table and normalization/matching structure were
# initially generated with AI and then edited by the team for this project POC.


@dataclass(frozen=True)
class Rule:
    question_id: str
    required_groups: Dict[str, List[List[str]]]
    min_groups_to_pass: Dict[str, int]


RULES = [
    Rule(
        question_id="q1_smoke_alarm_coverage",
        required_groups={
            "en": [
                ["smoke alarm", "smoke detector"],
                ["each house", "every home", "every dwelling unit", "all dwelling units", "each unit", "every home unit", "every dwelling", "each dwelling"],
                ["each storey", "every storey", "each floor", "every floor", "every room", "each room"],
            ],
            "fr": [
                ["avertisseur de fumee", "detecteur de fumee"],
                ["chaque logement", "tous les logements", "chaque unite d habitation", "chaque habitation"],
                ["chaque etage", "a chaque etage", "chaque niveau"],
            ],
        },
        min_groups_to_pass={"en": 2, "fr": 2},
    ),
    Rule(
        question_id="q2_exposed_live_parts",
        required_groups={
            "en": [
                ["bare live part", "exposed live wire", "exposed conductor", "energized conductor"],
                ["protect against accidental contact", "prevent accidental contact", "prevent touching", "protect from touch"],
                ["inaccessible", "enclosed", "compartment", "guarded location"],
            ],
            "fr": [
                ["partie nue sous tension", "fil sous tension expose", "conducteur expose"],
                ["proteger contre le contact accidentel", "eviter le contact", "proteger du toucher"],
                ["inaccessible", "enferme", "compartiment", "protege"],
            ],
        },
        min_groups_to_pass={"en": 2, "fr": 2},
    ),
    Rule(
        question_id="q3_co_alarm",
        required_groups={
            "en": [
                ["carbon monoxide alarm", "co alarm", "co detector"],
                ["heating appliance", "heater", "furnace", "heating system"],
                ["direct access", "indoor parking garage", "indoor garage"],
            ],
            "fr": [
                ["avertisseur de monoxyde de carbone", "detecteur co", "alarme co"],
                ["appareil de chauffage", "chauffage"],
                ["acces direct", "garage interieur", "stationnement interieur"],
            ],
        },
        min_groups_to_pass={"en": 2, "fr": 2},
    ),
]


def normalize(text: str) -> str:
    text = text.lower().strip()
    text = unicodedata.normalize("NFD", text)
    text = "".join(ch for ch in text if unicodedata.category(ch) != "Mn")
    text = re.sub(r"[^a-z0-9\s]", " ", text)
    text = re.sub(r"\s+", " ", text)
    return text.strip()


def phrase_match(answer_norm: str, phrase_norm: str) -> bool:
    escaped = re.escape(phrase_norm).replace("\\ ", r"\\s+")
    regex = re.compile(rf"(^|\s){escaped}($|\s)")
    return bool(regex.search(answer_norm)) or phrase_norm in answer_norm


def get_rule(question_id: str) -> Rule:
    for rule in RULES:
        if rule.question_id == question_id:
            return rule
    raise ValueError(f"Unknown question_id: {question_id}")


def verify_answer(question_id: str, language: str, answer_text: str) -> dict:
    rule = get_rule(question_id)
    groups = rule.required_groups[language]
    required_to_pass = rule.min_groups_to_pass.get(language, len(groups))
    answer_norm = normalize(answer_text)

    matched = 0
    missing_groups = []

    for idx, group in enumerate(groups, start=1):
        ok = any(phrase_match(answer_norm, normalize(phrase)) for phrase in group)
        if ok:
            matched += 1
        else:
            missing_groups.append({"group": idx, "expected": group})

    total = len(groups)
    ratio = (matched / total) if total else 0.0

    return {
        "question_id": question_id,
        "language": language,
        "is_correct": total > 0 and matched >= required_to_pass,
        "confidence": round(ratio, 2),
        "matched_groups": matched,
        "required_groups_to_pass": required_to_pass,
        "total_groups": total,
        "missing_groups": missing_groups,
        "reason": (
            "Required concept groups matched."
            if total > 0 and matched >= required_to_pass
            else f"Not enough required concept groups matched ({matched}/{required_to_pass})."
        ),
    }


def score_session(answers: List[dict], pass_threshold: float = 0.75) -> dict:
    if len(answers) != 3:
        raise ValueError("This tutorial flow expects exactly 3 answers.")

    results = [
        verify_answer(
            question_id=item["question_id"],
            language=item["language"],
            answer_text=item["answer_text"],
        )
        for item in answers
    ]

    score = sum(1 for item in results if item["is_correct"])
    total = len(results)
    percentage = (score / total) if total else 0.0

    return {
        "score": score,
        "total_questions": total,
        "percentage": round(percentage, 4),
        "pass_threshold": pass_threshold,
        "passed": percentage >= pass_threshold,
        "results": results,
    }


if __name__ == "__main__":
    sample = [
        {
            "question_id": "q1_smoke_alarm_coverage",
            "language": "en",
            "answer_text": "You need smoke alarms in every dwelling unit and on every floor.",
        },
        {
            "question_id": "q2_exposed_live_parts",
            "language": "en",
            "answer_text": "Any exposed live conductor must be guarded to prevent accidental contact and enclosed.",
        },
        {
            "question_id": "q3_co_alarm",
            "language": "en",
            "answer_text": "A CO detector is required with a heating appliance or direct access to an indoor garage.",
        },
    ]

    result = score_session(sample)
    print(result)
