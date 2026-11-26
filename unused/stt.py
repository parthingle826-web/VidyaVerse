import whisper
import json
model =whisper.load_model("large-v2")

result=model.transcribe(audio="audios/12.mp4_12_Exercise 1 - Pure HTML Media Player.mp3",language="hi",task="translate")

print(result)
# with open("output.json","w")as f:
#     json.dump(f, result)