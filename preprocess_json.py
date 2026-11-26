
import requests
import os
import json
import pandas as pd
import numpy as np
import joblib
from sklearn.metrics.pairwise import cosine_similarity

def create_embedding(text_list, batch_size=8):

    all_embeddings = []

    for i in range(0, len(text_list), batch_size):

        batch = text_list[i:i + batch_size]

        try:
            r = requests.post(
                "http://localhost:11434/api/embed",
                json={
                    "model": "bge-m3",
                    "input": batch
                },
                timeout=300
            )

            r.raise_for_status()

            data = r.json()

            if "embeddings" not in data:
                raise Exception(f"Invalid Ollama response: {data}")

            embeddings = data["embeddings"]

            if len(embeddings) != len(batch):
                raise Exception("Embedding count does not match input count")

            all_embeddings.extend(embeddings)

            print(
                f"Embedded {min(i + len(batch), len(text_list))}"
                f"/{len(text_list)} chunks"
            )

        except requests.exceptions.RequestException as e:
            print("Ollama API Error:", e)
            raise

    return all_embeddings


def generate_embeddings():

    json_files = sorted(
        file for file in os.listdir("jsons")
        if file.endswith(".json")
    )

    my_dicts = []
    chunk_id = 0

    for json_file in json_files:

        print(f"\nCreating embeddings for {json_file}")

        file_path = os.path.join("jsons", json_file)

        with open(file_path, "r", encoding="utf-8") as f:
            content = json.load(f)

        chunks = content["chunks"]

        if not chunks:
            print("No chunks found. Skipping:", json_file)
            continue

        texts = [chunk["text"] for chunk in chunks]

        embeddings = create_embedding(texts, batch_size=8)

        for i, chunk in enumerate(chunks):

            chunk["chunk_id"] = chunk_id
            chunk["embedding"] = embeddings[i]

            my_dicts.append(chunk)
            chunk_id += 1

    if not my_dicts:
        print("No chunks found. Please check your JSON files.")
        return

    df = pd.DataFrame.from_records(my_dicts)

    joblib.dump(df, "embeddings.joblib")

    print("\n========== PROCESSING COMPLETED ==========")
    print("Total JSON files:", len(json_files))
    print("Total chunks processed:", len(my_dicts))
    print("Embedding dimensions:", len(my_dicts[0]["embedding"]))

    print("\nDataFrame Preview:")
    print(df.head())

    print("\nDataFrame Shape:", df.shape)

    df.to_pickle("embedded_chunks.pkl")

    print("\nSaved successfully: embeddings.joblib and embedded_chunks.pkl")



if __name__ == "__main__":
    generate_embeddings()
