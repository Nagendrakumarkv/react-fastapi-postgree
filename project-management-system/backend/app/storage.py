from pathlib import Path
from uuid import uuid4

UPLOAD_DIR = Path(__file__).resolve().parent.parent / "uploads"

MAX_FILE_SIZE = 10 * 1024 * 1024  # 10 MB

ALLOWED_FILES = {
    ".pdf": {"application/pdf"},
    ".png": {"image/png"},
    ".jpg": {"image/jpeg"},
    ".jpeg": {"image/jpeg"},
    ".txt": {"text/plain"},
    ".docx": {
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    },
}


def ensure_upload_directory() -> None:
    UPLOAD_DIR.mkdir(parents=True, exist_ok=True)


def validate_file(filename: str, content_type: str) -> None:
    extension = Path(filename).suffix.lower()

    if extension not in ALLOWED_FILES:
        raise ValueError(
            "Unsupported file extension. "
            "Allowed: PDF, PNG, JPG, JPEG, TXT and DOCX."
        )

    allowed_mime_types = ALLOWED_FILES[extension]

    if content_type not in allowed_mime_types:
        raise ValueError(
            "File content type does not match its extension."
        )


def generate_stored_filename(filename: str) -> str:
    extension = Path(filename).suffix.lower()
    return f"{uuid4().hex}{extension}"


def get_storage_path(stored_filename: str) -> Path:
    # Never allow a path supplied by a user.
    if Path(stored_filename).name != stored_filename:
        raise ValueError("Invalid storage filename")

    return UPLOAD_DIR / stored_filename