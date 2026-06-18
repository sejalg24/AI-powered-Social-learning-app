from dotenv import load_dotenv
import os
import requests

load_dotenv()

print("KEY:", os.getenv("HF_API_KEY"))

API_URL = "https://api-inference.huggingface.co/models/mistralai/Mistral-7B-Instruct"

headers = {
    "Authorization": f"Bearer {os.getenv('HF_API_KEY')}"
}

try:
    response = requests.post(
        API_URL,
        headers=headers,
        json={
            "inputs": "Summarize: This is a long post about AI and social apps"
        }
    )

    result = response.json()

    # HF sometimes returns list
    if isinstance(result, list):
        print("AI OUTPUT:", result[0]["generated_text"])
    else:
        print("AI OUTPUT:", result)

except Exception as e:
    print("ERROR:", e)
