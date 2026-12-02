"""Exercise the public ADS loader with only the deployable skill tree available."""

import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import unittest


class AdsDispatcherTest(unittest.TestCase):
    def test_ads_load_from_skill_only_copy(self):
        source = Path(__file__).resolve().parents[1]
        skill_id = "hk-ads-drawing-package"
        expected_refs = [
            "ads/index.md",
            "ads/drawing-setup.md",
            "ads/partitions.md",
            "ads/doors-and-ironmongery.md",
            "ads/schedules.md",
            "ads/drawing-specification-links.md",
        ]
        with tempfile.TemporaryDirectory() as temp:
            skill_copy = Path(temp) / "hk-architect-master"
            shutil.copytree(source, skill_copy)
            topic_file = skill_copy / "subskills" / skill_id / f"{skill_id}.md"
            response = subprocess.run(
                [sys.executable, "-I", str(source / "main.py")],
                input=json.dumps({"tool": "load_sub_skill", "arguments": {"skill_id": skill_id}}),
                cwd=temp,
                env={**os.environ, "HK_ARCHITECT_SKILLS_ROOT": str(skill_copy)},
                capture_output=True,
                text=True,
                check=True,
            )
            result = json.loads(response.stdout)
            self.assertEqual(result.get("status"), "success", result)
            self.assertEqual(result["skill_id"], skill_id)
            self.assertEqual(result["instructions"], topic_file.read_text(encoding="utf-8"))
            self.assertCountEqual(result["references_available"], expected_refs)
            for ref in expected_refs:
                self.assertTrue((skill_copy / "references" / ref).is_file(), ref)
