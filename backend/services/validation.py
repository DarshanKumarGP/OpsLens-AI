def validate_record(fields):

    errors = []

    if not fields["shift"]:
        errors.append("Missing Shift")

    if not fields["machine_number"]:
        errors.append("Missing Machine Number")

    if not fields["quantity_produced"]:
        errors.append("Missing Quantity")

    if errors:
        return "Failed", errors

    return "Passed", []