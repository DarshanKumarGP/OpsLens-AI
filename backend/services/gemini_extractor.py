import os
import json
import google.generativeai as genai
from dotenv import load_dotenv

load_dotenv()

genai.configure(
    api_key=os.getenv("GEMINI_API_KEY")
)

model = genai.GenerativeModel("gemini-2.0-flash")


def extract_structured_data(text):

    prompt = f"""
You are an industrial document extraction system.

Extract the following fields from the OCR text.

Return ONLY valid JSON.

Fields:

date
shift
employee_number
operation_code
machine_number
work_order_number
quantity_produced
time_taken

OCR TEXT:

{text}
"""

    response = model.generate_content(prompt)

    result = response.text

    result = result.replace("```json", "")
    result = result.replace("```", "")

    return json.loads(result)