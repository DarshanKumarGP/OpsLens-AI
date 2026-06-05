import re


def extract_fields(text):

    data = {
        "date": "",
        "shift": "",
        "employee_number": "",
        "operation_code": "",
        "machine_number": "",
        "work_order_number": "",
        "quantity_produced": "",
        "time_taken": ""
    }

    patterns = {
        "date": r"(\d{1,2}[/-]\d{1,2}[/-]\d{2,4})",

        "shift": r"Shift\s*[:\-]?\s*([ABC])",

        "employee_number":
        r"Emp\s*No\.?\s*[:\-]?\s*(\w+)",

        "operation_code":
        r"Opn\s*Code\s*[:\-]?\s*(\w+)",

        "machine_number":
        r"Machine\s*No\.?\s*[:\-]?\s*(\w+)",

        "work_order_number":
        r"Work\s*Order\s*No\.?\s*[:\-]?\s*(\w+)",

        "quantity_produced":
        r"Qty.*?(\d+)",

        "time_taken":
        r"Time\s*taken.*?([\d\.]+)"
    }

    for field, pattern in patterns.items():

        match = re.search(
            pattern,
            text,
            re.IGNORECASE
        )

        if match:
            data[field] = match.group(1)

    print("\n========== EXTRACTED FIELDS ==========\n")
    print(data)

    return data