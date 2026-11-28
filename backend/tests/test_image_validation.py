from app.utils.image_validation import sniff_mime, ALLOWED_MIME_TYPES, EXTENSIONS


def test_allowed_mime_types():
    assert "image/jpeg" in ALLOWED_MIME_TYPES
    assert "image/png" in ALLOWED_MIME_TYPES
    assert "image/webp" in ALLOWED_MIME_TYPES
    assert EXTENSIONS["image/jpeg"] == "jpg"
    assert EXTENSIONS["image/png"] == "png"
    assert EXTENSIONS["image/webp"] == "webp"


def test_sniff_mime_jpeg():
    data = b"\xff\xd8\xff\xe0" + b"\x00" * 32
    assert sniff_mime(data) == "image/jpeg"


def test_sniff_mime_png():
    data = b"\x89PNG\r\n\x1a\n" + b"\x00" * 32
    assert sniff_mime(data) == "image/png"


def test_sniff_mime_webp():
    data = b"RIFF\x20\x00\x00\x00WEBP" + b"\x00" * 32
    assert sniff_mime(data) == "image/webp"


def test_sniff_mime_invalid():
    assert sniff_mime(b"GIF89a") is None
    assert sniff_mime(b"Random string data") is None
