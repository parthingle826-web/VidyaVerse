
import numpy as np
import joblib
import os

from dotenv import load_dotenv
from google import genai

from sklearn.metrics.pairwise import cosine_similarity
from preprocess_json import create_embedding



load_dotenv()

api_key = os.getenv("GEMINI_API_KEY")

if not api_key:
    raise ValueError("Gemini API key not found in .env")



client = genai.Client(api_key=api_key)



def inference(prompt):

    response = client.models.generate_content(
       model="gemini-2.5-flash",
        contents=prompt
    )

    return response.text



print("Loading database...")

df = joblib.load("embeddings.joblib")


stored_embeddings = np.vstack(df["embedding"].values)

print("Database loaded successfully!")
print("Total chunks:", len(df))



while True:

    incoming_query = input("\nAsk your question (type exit to stop): ")

    if incoming_query.lower().strip() == "exit":
        print("Thank you!")
        break

    if not incoming_query.strip():
        print("Please enter a question.")
        continue


   
    question_embedding = np.array(create_embedding([incoming_query]))

    similarities = cosine_similarity(
        stored_embeddings,
        question_embedding
    ).flatten()


   
    top_results = 3

    max_index = similarities.argsort()[::-1][:top_results]

    new_df = df.iloc[max_index].copy()

    new_df["similarity_score"] = similarities[max_index]


  
    prompt = f"""
I am teaching Web Development in my Sigma Web Development Course.

Here are video subtitle chunks containing video title, video number,
start time in seconds, end time in seconds, and transcript text:

{new_df[["title", "number", "start", "end", "text"]].to_json(orient="records", force_ascii=False)}

------------------------------------------------------------

User Question: "{incoming_query}"

Instructions:

1. Answer the question using the provided video chunks.
2. Explain where the topic is taught.
3. Mention the video title and video number.
4. Mention the relevant start and end timestamps.
5. Guide the user to the relevant part of the video.
6. If the question is unrelated to this Web Development course,
   explain that you can only answer questions related to this course.
7. Do not invent information that is not present in the provided chunks.
8. If the retrieved chunks do not contain enough information,
   clearly mention that.

"""


   
    with open("prompt.txt", "w", encoding="utf-8") as f:
        f.write(prompt)


   
    print("\nGenerating answer using Gemini...")

    try:

        response = inference(prompt)

        print("\n========== GEMINI GENERATED ANSWER ==========\n")

        print(response)


      
        with open("response.txt", "w", encoding="utf-8") as f:
            f.write(response)


    except Exception as e:

        print("\nGemini API Error:", e)
        continue


    print("\nResponse saved successfully in response.txt")

    print("\n========== TOP MATCHING RESULTS ==========")

    for index, item in new_df.iterrows():

        print("\nVideo:", item["title"])
        print("Video Number:", item["number"])

        print(
            "Timestamp:",
            item["start"],
            "-",
            item["end"],
            "seconds"
        )

        print("Similarity:", round(item["similarity_score"], 4))
        print("Transcript:", item["text"])

        print("-----------------------------------")
