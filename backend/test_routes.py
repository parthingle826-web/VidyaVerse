import sys
sys.path.insert(0, '.')
from fastapi.testclient import TestClient
from main import app

client = TestClient(app, raise_server_exceptions=False)

print("=== GET /health ===")
r = client.get('/health')
print("Status:", r.status_code)
try:
    d = r.json()
    print("ollama:", d.get("ollama"), "gemini:", d.get("gemini"), "chunks:", d.get("total_chunks"))
except Exception as e:
    print("Parse error:", e, r.text[:200])

print()
print("=== GET /api/courses ===")
r = client.get('/api/courses')
print("Status:", r.status_code)
if r.status_code == 200:
    data = r.json()
    print("Videos:", data["total_videos"], "Chunks:", data["total_chunks"])
    v = data['videos'][0]
    print("First video: #" + v["number"] + " youtube_link=" + str(v["youtube_link"]))
else:
    print("Error:", r.text[:300])

print()
print("=== GET /api/courses/1/transcript ===")
r = client.get('/api/courses/1/transcript?page=1&page_size=3')
print("Status:", r.status_code)
if r.status_code == 200:
    data = r.json()
    print("Chunks on page:", len(data["chunks"]))
    c = data["chunks"][0]
    print("First chunk: start=" + str(c["start"]) + " youtube_link=" + str(c["youtube_link"]))
else:
    print("Error:", r.text[:300])

print()
print("=== GET /api/analytics/dashboard ===")
r = client.get('/api/analytics/dashboard')
print("Status:", r.status_code)
if r.status_code == 200:
    data = r.json()
    print("Lectures:", data["total_lectures"], "Chunks:", data["total_chunks"])
else:
    print("Error:", r.text[:300])

print()
print("=== GET /api/history ===")
r = client.get('/api/history')
print("Status:", r.status_code, "Body:", r.text[:100])

print()
print("=== GET /api/notes ===")
r = client.get('/api/notes')
print("Status:", r.status_code, "Body:", r.text[:100])

print()
print("=== POST /api/search ===")
r = client.post('/api/search', json={"query": "CSS box model", "top_k": 3})
print("Status:", r.status_code)
if r.status_code == 200:
    data = r.json()
    print("Results:", data["total_results"])
    if data["results"]:
        res = data["results"][0]
        print("First result youtube_link:", res.get("youtube_link"))
else:
    print("Error:", r.text[:300])

print()
print("ALL ROUTE TESTS COMPLETE")
