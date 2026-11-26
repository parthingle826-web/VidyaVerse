

import sys
import re
import json
from pathlib import Path


ROOT = Path(__file__).parent.parent.parent
sys.path.insert(0, str(ROOT / "backend"))

from config import VIDEO_ID_MAP, is_valid_youtube_id 

EXPECTED_NUMBERS = {str(i) for i in range(1, 21)}
YT_OEMBED = "https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v={}&format=json"

print("=" * 60)
print("YouTube Video ID Validation Report")
print("=" * 60)


print("\n[1] Format check (^[A-Za-z0-9_-]{11}$):")
format_ok = True
for num in sorted(VIDEO_ID_MAP, key=lambda x: int(x)):
    vid_id = VIDEO_ID_MAP[num]
    valid = is_valid_youtube_id(vid_id)
    status = "✅ VALID  " if valid else "❌ INVALID"
    if not valid:
        format_ok = False
    print(f"  #{num:>2}: {vid_id!r:15}  {status}")


print("\n[2] Uniqueness check:")
seen: dict[str, list[str]] = {}
for num, vid_id in VIDEO_ID_MAP.items():
    if vid_id:
        seen.setdefault(vid_id, []).append(num)
duplicates = {vid_id: nums for vid_id, nums in seen.items() if len(nums) > 1}
if duplicates:
    for vid_id, nums in duplicates.items():
        print(f"  ❌ DUPLICATE: {vid_id!r} used by videos {nums}")
else:
    print("  ✅ No duplicates found.")

print("\n[3] Coverage check:")
present = set(VIDEO_ID_MAP.keys())
missing = EXPECTED_NUMBERS - present
empty = {n for n, v in VIDEO_ID_MAP.items() if not v}
extra = present - EXPECTED_NUMBERS
if missing:
    print(f"  ❌ Missing entries: {sorted(missing, key=int)}")
elif empty:
    print(f"  ⚠️  Empty IDs (no link): {sorted(empty, key=int)}")
else:
    print(f"  ✅ All {len(EXPECTED_NUMBERS)} videos covered.")
if extra:
    print(f"  ⚠️  Unexpected entries: {sorted(extra)}")

print("\n[4] YouTube oEmbed availability (requires internet):")
try:
    import urllib.request
    network_available = True
    results: list[dict] = []
    for num in sorted(VIDEO_ID_MAP, key=lambda x: int(x)):
        vid_id = VIDEO_ID_MAP[num]
        if not is_valid_youtube_id(vid_id):
            results.append({"num": num, "id": vid_id, "status": "SKIP_INVALID"})
            continue
        url = YT_OEMBED.format(vid_id)
        try:
            with urllib.request.urlopen(url, timeout=5) as resp:
                data = json.loads(resp.read())
                results.append({"num": num, "id": vid_id, "status": "OK", "title": data.get("title", "?")})
        except Exception as exc:
            code = getattr(exc, "code", "ERR")
            results.append({"num": num, "id": vid_id, "status": f"FAIL:{code}"})

    ok = sum(1 for r in results if r["status"] == "OK")
    fail = sum(1 for r in results if r["status"].startswith("FAIL"))
    print(f"  Checked {len(results)} IDs — {ok} OK, {fail} failed.\n")
    for r in results:
        icon = "✅" if r["status"] == "OK" else ("⚠️ " if r["status"].startswith("SKIP") else "❌")
        title = f" — {r['title']}" if "title" in r else f" — {r['status']}"
        print(f"  {icon} #{r['num']:>2}: {r['id']}{title}")
except ImportError:
    print("  ⚠️  urllib not available, skipping network check.")

print("\n" + "=" * 60)
print("Done. Set any incorrect ID to \"\" in backend/config.py VIDEO_ID_MAP.")
print("=" * 60)
