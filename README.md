# OpsLens AI

## AI-Powered Manufacturing Document Intelligence Platform

OpsLens AI is an intelligent document processing system designed to automate the extraction, validation, review, and management of manufacturing documents.

The platform uses OCR and rule-based extraction to convert unstructured manufacturing records into structured digital data, reducing manual effort and improving operational efficiency.

---

## Project Overview

Manufacturing industries often rely on handwritten or scanned shop-floor documents containing production information.

OpsLens AI automates:

- Document Digitization
- OCR Text Extraction
- Field Extraction
- Confidence Scoring
- Validation Workflow
- Manual Review Process
- Document Management
- Analytics Dashboard

---

## Features

### Document Upload

Upload:

- JPG
- PNG
- PDF

manufacturing documents through a modern web interface.

---

### OCR Extraction

Extracts text using EasyOCR.

Converts scanned images into machine-readable text.

---

### Structured Data Extraction

Automatically extracts:

- Date
- Shift
- Employee Number
- Machine Number
- Operation Code
- Work Order Number
- Quantity Produced
- Time Taken

---

### Confidence Scoring

Calculates extraction confidence based on available fields.

Provides transparency for extracted results.

---

### Validation Engine

Automatically validates extracted information.

Examples:

- Missing Shift
- Missing Machine Number
- Missing Quantity Produced

Documents are marked as:

- Passed
- Failed
- Reviewed

---

### Manual Review Workflow

Reviewers can:

- Inspect extracted data
- Correct inaccurate fields
- Save reviewed documents

This creates a Human-in-the-Loop validation workflow.

---

### Analytics Dashboard

Displays:

- Total Uploaded Documents
- Passed Documents
- Failed Documents
- Reviewed Documents

Provides real-time visibility into document processing performance.

---

### Document History

Maintains complete document records including:

- File Name
- Status
- Confidence Score
- Validation Status

---

## System Architecture

```text
User Upload
      │
      ▼
OCR Engine (EasyOCR)
      │
      ▼
Field Extraction
      │
      ▼
Confidence Scoring
      │
      ▼
Validation Engine
      │
      ▼
Database Storage
      │
      ▼
Review Workflow
      │
      ▼
Analytics Dashboard
```

---

## Technology Stack

### Frontend

- React.js
- Axios
- JavaScript
- CSS

### Backend

- FastAPI
- SQLAlchemy
- Python

### AI / OCR

- EasyOCR
- OpenCV

### Database

- SQLite

### Tools

- Git
- GitHub
- VS Code

---

## Project Screenshots

### Dashboard

![Dashboard](screenshots/dashboard.png)

---

### Upload Workflow

![Upload](screenshots/uplod.png)

---

### Review Workflow

![Review](screenshots/review-workflow.png)

---

### Analytics

![History](screenshots/analytics.png)

---

## Installation

### Clone Repository

```bash
git clone https://github.com/YOUR_USERNAME/OpsLens-AI.git

cd OpsLens-AI
```

---

## Backend Setup

```bash
cd backend

pip install -r requirements.txt

uvicorn main:app --reload
```

Backend URL:

```text
http://127.0.0.1:8000
```

Swagger Documentation:

```text
http://127.0.0.1:8000/docs
```

---

## Frontend Setup

```bash
cd frontend

npm install

npm run dev
```

Frontend URL:

```text
http://localhost:5173
```

---

## API Endpoints

### Upload Document

```http
POST /upload
```

---

### Get All Documents

```http
GET /documents
```

---

### Get Single Document

```http
GET /document/{id}
```

---

### Update Reviewed Document

```http
PUT /document/{id}
```


## Future Enhancements

- Gemini AI based extraction
- PDF document support
- Duplicate document detection
- User authentication
- Role-based access control
- Export to CSV/Excel
- Cloud deployment
- Production database support

---

## Author

### Darshan Kumar GP

AI & Machine Learning Engineer

- Python
- FastAPI
- React
- Machine Learning
- Deep Learning
- Computer Vision

GitHub:

https://github.com/DarshanKumarGP

LinkedIn:

https://www.linkedin.com/in/darshankumargp

---

## License
MIT License

Copyright (c) 2026 Darshan Kumar GP

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files...

This project is developed for educational and demonstration purposes.

© 2026 Darshan Kumar GP