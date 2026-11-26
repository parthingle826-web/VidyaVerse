import whisper
import json
import os

model = whisper.load_model("base")

audios = os.listdir("audios")

os.makedirs("jsons", exist_ok=True)

for audio in audios:

    if audio.endswith(".mp3"):

        
        name = os.path.splitext(audio)[0]

      
        parts = name.split("_", 2)

        
        number = parts[0].replace(".mp4", "")

       
        title = parts[2] if len(parts) > 2 else parts[1]

        print("\nProcessing:", audio)
        print("Number:", number)
        print("Title:", title)

        result = model.transcribe(
            audio=os.path.join("audios", audio),
            language="hi",
            task="translate",
            word_timestamps=False
        )

        chunks = []

        for segment in result["segments"]:
            chunks.append({
                "number": number,
                "title": title,
                "start": segment["start"],
                "end": segment["end"],
                "text": segment["text"]
            })

        chunks_with_metadata = {
            "chunks": chunks,
            "text": result["text"]
        }

       
        output_file = os.path.join(
            "jsons",
            f"{number}.json"
        )

        with open(output_file, "w", encoding="utf-8") as f:

            json.dump(
                chunks_with_metadata,
                f,
                ensure_ascii=False,
                indent=2
            )

        print("Completed:", output_file)