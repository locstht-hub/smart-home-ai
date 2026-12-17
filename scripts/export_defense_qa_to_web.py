#!/usr/bin/env python3
"""Export curated 309 defense Q&A bank to project-site/defense-qa-data.js."""

from __future__ import annotations

import json
import re
import sys
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent.parent
PRESENTATION_DIR = ROOT_DIR / "presentation_master"
OUTPUT_PATH = ROOT_DIR / "project-site" / "defense-qa-data.js"

sys.path.insert(0, str(PRESENTATION_DIR))
from defense_committee import COMMITTEE_QA  # noqa: E402
from defense_followups_hw import HW_FOLLOWUPS  # noqa: E402
from defense_followups_sw import SW_FOLLOWUPS  # noqa: E402
from defense_qa_bank_hw import CURATED_QA_PART1  # noqa: E402
from defense_qa_bank_sw import CURATED_QA_PART2  # noqa: E402


def clean_plain_text(value: object) -> str:
    """Strip markdown bold/code markers and normalize whitespace for plain text UI."""
    text = str(value or "")
    text = re.sub(r"\*\*(.+?)\*\*", r"\1", text)
    text = text.replace("**", "")
    text = re.sub(r"`([^`]+)`", r"\1", text)
    text = text.replace("`", "")
    text = re.sub(r"\s+", " ", text).strip()
    return text


def main() -> int:
    additions = sorted(
        list(COMMITTEE_QA) + list(SW_FOLLOWUPS) + list(HW_FOLLOWUPS),
        key=lambda q: q["id"],
    )
    combined = list(CURATED_QA_PART1) + list(CURATED_QA_PART2) + additions
    exported = []
    seen_ids: set[str] = set()

    for raw in combined:
        qid = clean_plain_text(raw.get("id", ""))
        if not qid or qid in seen_ids:
            raise ValueError(f"Duplicate or empty QID: {qid!r}")
        seen_ids.add(qid)
        item = {
            "id": qid,
            "topic": clean_plain_text(raw.get("topic", "")),
            "diff": clean_plain_text(raw.get("diff", "")),
            "role": clean_plain_text(raw.get("role", "")),
            "q": clean_plain_text(raw.get("q", "")),
            "intent": clean_plain_text(raw.get("intent", "")),
            "a": clean_plain_text(raw.get("a", "")),
            "trap": clean_plain_text(raw.get("trap", "")),
            "ref": clean_plain_text(raw.get("ref", "")),
        }
        if raw.get("follow"):
            item["follow"] = clean_plain_text(raw.get("follow"))
        if raw.get("reply"):
            item["reply"] = clean_plain_text(raw.get("reply"))
        if raw.get("priority"):
            item["priority"] = clean_plain_text(raw.get("priority"))
        for key, val in item.items():
            if "**" in val or "`" in val:
                raise ValueError(f"Unstripped markdown in {qid}.{key}: {val}")
        exported.append(item)

    if len(exported) != 309:
        raise ValueError(f"Expected 309 exported items, got {len(exported)}")

    payload = json.dumps(exported, ensure_ascii=False, indent=2)
    js_content = (
        "(function (root) {\n"
        f"  const DEFENSE_QA_BANK = {payload};\n\n"
        "  if (typeof module !== \"undefined\" && module.exports) {\n"
        "    module.exports = DEFENSE_QA_BANK;\n"
        "  }\n"
        "  if (root) {\n"
        "    root.DEFENSE_QA_BANK = DEFENSE_QA_BANK;\n"
        "  }\n"
        "})(typeof window !== \"undefined\" ? window : globalThis);\n"
    )
    OUTPUT_PATH.write_text(js_content, encoding="utf-8")
    print(f"Exported {len(exported)} items to {OUTPUT_PATH}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
