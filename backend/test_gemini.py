from services.gemini_extractor import extract_structured_data

sample = """
Date: 05/06/2026
Shift: A
Employee Number: EMP102
Machine Number: M-001
Work Order Number: WO1234
Quantity Produced: 250
Time Taken: 5
"""

print(
    extract_structured_data(sample)
)