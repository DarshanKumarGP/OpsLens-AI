def calculate_confidence(fields):

    total = len(fields)

    found = 0

    for value in fields.values():
        if value:
            found += 1

    return round(found / total, 2)