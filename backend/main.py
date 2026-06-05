import json
import os
import shutil

from fastapi import FastAPI, UploadFile, File, Body, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from services.extractor import extract_fields
from services.confidence import calculate_confidence
from services.validation import validate_record
from services.ocr import extract_text

from database import engine, SessionLocal
from models import Base, Document

# ── Bootstrap ──────────────────────────────────────────────────────────────────
Base.metadata.create_all(bind=engine)

app = FastAPI(title="OpsLens AI", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)


# ── Utility ────────────────────────────────────────────────────────────────────

def _serialize_doc(doc: Document) -> dict:
    """
    Convert a Document ORM object to a plain dict that the frontend can consume.
    Deserialises the JSON-encoded validation_errors and field_confidence columns
    so the frontend receives proper arrays / objects instead of raw strings.
    """
    d = {
        "id":               doc.id,
        "filename":         doc.filename,
        "filepath":         doc.filepath,
        "status":           doc.status,
        "extracted_text":   doc.extracted_text,
        "date":             doc.date,
        "shift":            doc.shift,
        "employee_number":  doc.employee_number,
        "operation_code":   doc.operation_code,
        "machine_number":   doc.machine_number,
        "work_order_number":doc.work_order_number,
        "quantity_produced":doc.quantity_produced,
        "time_taken":       doc.time_taken,
        "confidence_score": doc.confidence_score,
        "validation_status":doc.validation_status,
        "validation_errors": [],
        "field_confidence":  {},
    }

    # Safely deserialise JSON columns
    try:
        if doc.validation_errors:
            d["validation_errors"] = json.loads(doc.validation_errors)
    except (TypeError, ValueError):
        d["validation_errors"] = []

    try:
        if doc.field_confidence:
            d["field_confidence"] = json.loads(doc.field_confidence)
    except (TypeError, ValueError):
        d["field_confidence"] = {}

    return d


def _check_duplicate_work_order(db, work_order_number: str, exclude_id: int = None) -> bool:
    """
    Returns True if another document already has this work_order_number.
    Used both on upload and on manual review save.
    """
    if not work_order_number or work_order_number.strip() == "":
        return False

    query = db.query(Document).filter(
        Document.work_order_number == work_order_number.strip()
    )

    if exclude_id is not None:
        query = query.filter(Document.id != exclude_id)

    return query.first() is not None


# ── Routes ─────────────────────────────────────────────────────────────────────

@app.get("/")
def home():
    return {"message": "OpsLens AI Backend Running", "version": "1.0.0"}


@app.get("/documents")
def get_documents():
    db = SessionLocal()
    try:
        docs = db.query(Document).order_by(Document.id.desc()).all()
        return [_serialize_doc(d) for d in docs]
    finally:
        db.close()


@app.get("/document/{doc_id}")
def get_document(doc_id: int):
    db = SessionLocal()
    try:
        doc = db.query(Document).filter(Document.id == doc_id).first()
        if not doc:
            raise HTTPException(status_code=404, detail="Document not found")
        return _serialize_doc(doc)
    finally:
        db.close()


@app.post("/upload")
async def upload_document(file: UploadFile = File(...)):

    # ── 1. Save file to disk ───────────────────────────────────────────────────
    file_path = os.path.join(UPLOAD_DIR, file.filename)
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    db = SessionLocal()
    try:

        # ── 2. OCR ─────────────────────────────────────────────────────────────
        ocr_text = extract_text(file_path)
        print("\n========== OCR TEXT ==========")
        print(ocr_text)

        # ── 3. Field extraction ────────────────────────────────────────────────
        fields = extract_fields(ocr_text)
        print("\n========== EXTRACTED FIELDS ==========")
        print(fields)

        # ── 4. Per-field confidence ────────────────────────────────────────────
        # calculate_confidence should return either:
        #   - a float (legacy aggregate), OR
        #   - a dict {"overall": float, "fields": {field_name: float}}
        # We handle both so we don't break existing implementations.
        raw_confidence = calculate_confidence(fields)

        if isinstance(raw_confidence, dict):
            aggregate_confidence  = float(raw_confidence.get("overall", 0.0))
            per_field_confidence  = raw_confidence.get("fields", {})
        else:
            aggregate_confidence  = float(raw_confidence)
            # Derive simple per-field scores from whether the field was extracted
            per_field_confidence  = {
                k: (aggregate_confidence if v and str(v).strip() else 0.1)
                for k, v in fields.items()
            }

        print("\n========== CONFIDENCE ==========")
        print(aggregate_confidence, per_field_confidence)

        # ── 5. Duplicate work order check ──────────────────────────────────────
        work_order = fields.get("work_order_number", "").strip()
        is_duplicate = _check_duplicate_work_order(db, work_order)

        # ── 6. Validation ──────────────────────────────────────────────────────
        validation_status, errors = validate_record(fields)

        # Append duplicate warning to errors if detected
        if is_duplicate and work_order:
            errors = list(errors) if errors else []
            errors.append(
                f"Duplicate work order number detected: '{work_order}' already exists."
            )
            validation_status = "Failed"

        print("\n========== VALIDATION ==========")
        print(validation_status)
        if errors:
            print(errors)

        # ── 7. Persist to database ─────────────────────────────────────────────
        new_doc = Document(
            filename           = file.filename,
            filepath           = file_path,
            status             = "Processed",

            extracted_text     = ocr_text,

            date               = fields.get("date",             ""),
            shift              = fields.get("shift",            ""),
            employee_number    = fields.get("employee_number",  ""),
            operation_code     = fields.get("operation_code",   ""),
            machine_number     = fields.get("machine_number",   ""),
            work_order_number  = fields.get("work_order_number",""),
            quantity_produced  = fields.get("quantity_produced",""),
            time_taken         = fields.get("time_taken",       ""),

            confidence_score   = aggregate_confidence,
            field_confidence   = json.dumps(per_field_confidence),

            validation_status  = validation_status,
            validation_errors  = json.dumps(errors if errors else []),
        )

        db.add(new_doc)
        db.commit()
        db.refresh(new_doc)

        return {
            "message":          "File uploaded and processed successfully",
            "document_id":      new_doc.id,
            "confidence":       aggregate_confidence,
            "validation_status":validation_status,
            "validation_errors":errors if errors else [],
            "is_duplicate":     is_duplicate,
        }

    finally:
        db.close()


@app.put("/document/{doc_id}")
def update_document(doc_id: int, payload: dict = Body(...)):

    db = SessionLocal()
    try:
        doc = db.query(Document).filter(Document.id == doc_id).first()
        if not doc:
            raise HTTPException(status_code=404, detail="Document not found")

        # ── Update editable fields from payload ────────────────────────────────
        editable_fields = [
            "date", "shift", "employee_number", "operation_code",
            "machine_number", "work_order_number", "quantity_produced", "time_taken",
        ]
        for field in editable_fields:
            if field in payload:
                setattr(doc, field, payload[field])

        # ── Duplicate work order check (excluding self) ────────────────────────
        new_work_order = payload.get("work_order_number", doc.work_order_number or "")
        is_duplicate = _check_duplicate_work_order(db, new_work_order, exclude_id=doc_id)

        # ── Re-run validation on the corrected data ────────────────────────────
        corrected_fields = {
            "date":             doc.date,
            "shift":            doc.shift,
            "employee_number":  doc.employee_number,
            "operation_code":   doc.operation_code,
            "machine_number":   doc.machine_number,
            "work_order_number":doc.work_order_number,
            "quantity_produced":doc.quantity_produced,
            "time_taken":       doc.time_taken,
        }

        new_validation_status, new_errors = validate_record(corrected_fields)

        if is_duplicate and new_work_order.strip():
            new_errors = list(new_errors) if new_errors else []
            new_errors.append(
                f"Duplicate work order number: '{new_work_order}' already exists."
            )
            new_validation_status = "Failed"

        # If the reviewer explicitly set a validation_status in the payload
        # (e.g. they forced it to "Reviewed"), honour it — but only when
        # re-validation also passes or they explicitly override.
        explicit_status = payload.get("validation_status")
        if explicit_status and explicit_status in ("Reviewed", "Passed", "Failed"):
            doc.validation_status = explicit_status
        else:
            # If re-validation passes after corrections, mark as Reviewed
            if new_validation_status == "Passed":
                doc.validation_status = "Passed"
            else:
                doc.validation_status = "Reviewed"
            # Always mark as Reviewed on manual save — reviewer takes ownership.
            # But keep errors updated so they are visible next time.

        doc.validation_errors = json.dumps(new_errors if new_errors else [])

        db.commit()

        return {
            "message":           "Document updated successfully",
            "validation_status": doc.validation_status,
            "validation_errors": new_errors if new_errors else [],
        }

    finally:
        db.close()


@app.delete("/document/{doc_id}")
def delete_document(doc_id: int):
    """
    Optional but useful: delete a document record and its uploaded file.
    Satisfies the 'view upload history' requirement by allowing cleanup.
    """
    db = SessionLocal()
    try:
        doc = db.query(Document).filter(Document.id == doc_id).first()
        if not doc:
            raise HTTPException(status_code=404, detail="Document not found")

        # Remove file from disk
        if doc.filepath and os.path.exists(doc.filepath):
            os.remove(doc.filepath)

        db.delete(doc)
        db.commit()

        return {"message": "Document deleted successfully"}

    finally:
        db.close()


@app.get("/analytics")
def get_analytics():
    """
    Dedicated analytics endpoint — returns pre-aggregated data for the dashboard.
    Frontend can call this instead of computing everything client-side.
    """
    db = SessionLocal()
    try:
        docs = db.query(Document).all()

        total       = len(docs)
        passed      = sum(1 for d in docs if d.validation_status == "Passed")
        failed      = sum(1 for d in docs if d.validation_status == "Failed")
        reviewed    = sum(1 for d in docs if d.validation_status == "Reviewed")

        shift_counts   = {}
        machine_counts = {}
        total_qty      = 0.0
        conf_sum       = 0.0
        conf_count     = 0

        for d in docs:
            if d.shift and d.shift.strip():
                shift_counts[d.shift.strip()] = shift_counts.get(d.shift.strip(), 0) + 1

            if d.machine_number and d.machine_number.strip():
                machine_counts[d.machine_number.strip()] = machine_counts.get(d.machine_number.strip(), 0) + 1

            try:
                total_qty += float(d.quantity_produced or 0)
            except (ValueError, TypeError):
                pass

            if d.confidence_score is not None:
                conf_sum   += d.confidence_score
                conf_count += 1

        return {
            "total":           total,
            "passed":          passed,
            "failed":          failed,
            "reviewed":        reviewed,
            "shift_counts":    shift_counts,
            "machine_counts":  machine_counts,
            "total_quantity":  total_qty,
            "avg_confidence":  round(conf_sum / conf_count, 3) if conf_count else 0,
        }

    finally:
        db.close()