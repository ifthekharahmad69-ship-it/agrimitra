from app.services.sarvam_service import SPEECH_CODES, _plain, _chunks


def test_speech_language_codes():
    assert SPEECH_CODES["te"] == "te-IN"
    assert SPEECH_CODES["hi"] == "hi-IN"
    assert SPEECH_CODES["en"] == "en-IN"


def test_plain_markdown_stripping():
    raw = "**Rice Blast** detected with _high confidence_! #paddy"
    cleaned = _plain(raw)
    assert "**" not in cleaned
    assert "_" not in cleaned
    assert "#" not in cleaned
    assert "Rice Blast detected with high confidence! paddy" == cleaned


def test_chunking_short_text():
    text = "నమస్కారం రైతు సోదరులారా. మీ పంటలో అగ్గి తెగులు గుర్తించబడింది."
    chunks = _chunks(text)
    assert len(chunks) == 1
    assert "నమస్కారం" in chunks[0]


def test_chunking_long_text():
    sentences = [f"వాక్యము సంఖ్య {i}." for i in range(100)]
    long_text = " ".join(sentences)
    chunks = _chunks(long_text)
    assert len(chunks) >= 1
    for c in chunks:
        assert len(c) <= 1500
