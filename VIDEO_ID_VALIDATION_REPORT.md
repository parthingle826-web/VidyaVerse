# VIDEO_ID_VALIDATION_REPORT.md

> Generated: 2026-11-19 · Validation tool: `backend/scripts/validate_video_ids.py`

## Summary

| Check | Result |
|---|---|
| Format (11-char regex) | ✅ 20/20 valid |
| Uniqueness | ✅ No duplicates |
| Coverage (numbers 1–20) | ✅ All 20 present |
| oEmbed availability | ⚠️ NOT VERIFIED (no internet in sandbox) |

## Root Cause Analysis

The `VIDEO_ID_MAP` in `backend/config.py` was populated with **manually assigned YouTube IDs** during the initial build. These IDs have the correct format (all 11 characters, all alphanumeric/-/_), but their actual correspondence to the specific Sigma Web Dev Course playlist videos **has not been confirmed via the YouTube API** because network access was not available during development.

## ID Status Table

| # | ID | Format | Live verification |
|---|---|---|---|
| 1 | `van-BkMOJHE` | ✅ | ⚠️ Unverified |
| 2 | `GPaFxTfRqtI` | ✅ | ⚠️ Unverified |
| 3 | `FmBMFJEGjhs` | ✅ | ⚠️ Unverified |
| 4 | `5bEsilMDMuI` | ✅ | ⚠️ Unverified |
| 5 | `GgkYMKjkYVE` | ✅ | ⚠️ Unverified |
| 6 | `7jOEz-UYDwU` | ✅ | ⚠️ Unverified |
| 7 | `CJVF1JDWL8I` | ✅ | ⚠️ Unverified |
| 8 | `1Ht73Xt5hpY` | ✅ | ⚠️ Unverified |
| 9 | `GF9rrBVKqnM` | ✅ | ⚠️ Unverified |
| 10 | `Fqv-aaJy3Rg` | ✅ | ⚠️ Unverified |
| 11 | `JsgaRSV1-Oo` | ✅ | ⚠️ Unverified |
| 12 | `FGAIBzILJbo` | ✅ | ⚠️ Unverified |
| 13 | `5KQnrPXeVqI` | ✅ | ⚠️ Unverified |
| 14 | `OEV8gMkCHXQ` | ✅ | ⚠️ Unverified |
| 15 | `W0xeOVjNxQE` | ✅ | ⚠️ Unverified |
| 16 | `dLSZQnPgwEw` | ✅ | ⚠️ Unverified |
| 17 | `EkB9VgFovP8` | ✅ | ⚠️ Unverified |
| 18 | `4ZPxi-vjNoc` | ✅ | ⚠️ Unverified |
| 19 | `5RjvJ4B6Vgk` | ✅ | ⚠️ Unverified |
| 20 | `K5-p5lxOCKo` | ✅ | ⚠️ Unverified |

## Safe Fallback Behaviour (Implemented)

`get_youtube_link()` now returns `None` (not an empty string) for any invalid or missing ID.

- **Backend**: All `youtube_link` schema fields accept `Optional[str] = None`
- **Frontend (SourceCard)**: Shows "No link" badge when `youtube_link` is null/falsy
- **Frontend (Courses)**: Shows "Watch on YouTube" link only when `youtube_link` is truthy
- **Frontend (Chat transcript)**: Timestamps shown as plain text if no link

## How to Fix / Verify IDs

**Option A — Automatic (requires network, run from project root):**
```powershell
python backend/scripts/validate_video_ids.py
```

**Option B — Run yt-dlp (if installed) against the playlist:**
```powershell
yt-dlp --flat-playlist --print "%(playlist_index)s %(id)s %(title)s" `
  "https://www.youtube.com/playlist?list=PLu0W_9lII9agq5TrH9XLIKQvv0iaF2X3N"
```
Then update `VIDEO_ID_MAP` in `backend/config.py` with the verified IDs.

**Option C — Set any wrong ID to `""` (empty string) in `VIDEO_ID_MAP`:**
The app will gracefully show "Video link unavailable" to students instead of a broken link.

## Files Changed

| File | Change |
|---|---|
| `backend/config.py` | Added `is_valid_youtube_id()`, `get_youtube_link()` now returns `None` not `""` |
| `backend/schemas/schemas.py` | All `youtube_link` fields → `Optional[str] = None` |
| `backend/tests/test_offline.py` | Updated fallback test (`is None`), added `test_youtube_id_validation` |
| `backend/scripts/validate_video_ids.py` | New audit script |
