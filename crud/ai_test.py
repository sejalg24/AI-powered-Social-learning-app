from dotenv import load_dotenv
import os
from openai import OpenAI

load_dotenv()

print("KEY:", os.getenv("OPENAI_API_KEY"))

client = OpenAI()

try:
    res = client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[
            {"role": "user", "content": "Summarize: This is a long post about AI and social apps"}
        ]
    )
    print("AI OUTPUT:", res.choices[0].message.content)
except Exception as e:
    print("ERROR:", e)
