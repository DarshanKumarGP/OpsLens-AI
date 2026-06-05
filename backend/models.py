from sqlalchemy import Column, Integer, String, Float, Text
from database import Base


class Document(Base):
    __tablename__ = "documents"

    id                 = Column(Integer, primary_key=True, index=True)

    filename           = Column(String,  nullable=False)
    filepath           = Column(String,  nullable=False)
    status             = Column(String,  default="Processed")

    extracted_text     = Column(Text,    nullable=True)

    # ── Extracted fields ──────────────────────────────────────────────────────
    date               = Column(String,  default="")
    shift              = Column(String,  default="")
    employee_number    = Column(String,  default="")
    operation_code     = Column(String,  default="")
    machine_number     = Column(String,  default="")
    work_order_number  = Column(String,  default="", index=True)  # indexed for duplicate check
    quantity_produced  = Column(String,  default="")
    time_taken         = Column(String,  default="")

    # ── Confidence ────────────────────────────────────────────────────────────
    confidence_score   = Column(Float,   default=0.0)
    # JSON-encoded dict of per-field confidence scores
    # e.g. {"date": 0.9, "shift": 0.4, "machine_number": 0.1}
    field_confidence   = Column(Text,    nullable=True)

    # ── Validation ────────────────────────────────────────────────────────────
    validation_status  = Column(String,  default="Pending")
    # JSON-encoded list of error strings
    # e.g. ["Missing mandatory field: shift", "Invalid machine code format"]
    validation_errors  = Column(Text,    nullable=True)