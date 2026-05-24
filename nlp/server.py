"""
NLP Flask Server — Exposes the Capstone2_NLP notebook logic as HTTP endpoints.

Endpoints:
  POST /translate   — Clean + translate text to English
  POST /sentiment   — Clean + translate + sentiment analysis
  POST /chat        — Clean + translate + sentiment + contextual summary
  GET  /health      — Health check

Run:
  python nlp/server.py
"""

import os
import traceback
from flask import Flask, request, jsonify
from flask_cors import CORS
from transformers import pipeline
from deep_translator import GoogleTranslator

# ---------------------------------------------------------------------------
# App setup
# ---------------------------------------------------------------------------
app = Flask(__name__)
CORS(app)

PORT = int(os.environ.get("NLP_PORT", 5000))

# ---------------------------------------------------------------------------
# Model loading (once at startup)
# ---------------------------------------------------------------------------
print("[NLP] Loading sentiment model: cardiffnlp/twitter-xlm-roberta-base-sentiment ...")
sentiment_model = pipeline(
    "sentiment-analysis",
    model="cardiffnlp/twitter-xlm-roberta-base-sentiment",
)
print("[NLP] Model loaded successfully!")

# ---------------------------------------------------------------------------
# Helpers — copied directly from Capstone2_NLP.ipynb
# ---------------------------------------------------------------------------

# Language code mapping for deep-translator
LANG_MAP = {
    "English": "en",
    "Hindi": "hi",
    "Bengali": "bn",
    "Odia": "or",
    "Sanskrit": "sa",
}


def clean_text(text: str) -> str:
    """Normalise whitespace — mirrors notebook cell 12."""
    text = str(text).strip()
    text = " ".join(text.split())
    return text


def translate_to_english(text: str, language: str) -> str:
    """Translate to English — mirrors notebook cell 14."""
    try:
        if language == "English":
            return text
        return GoogleTranslator(source="auto", target="en").translate(text)
    except Exception:
        return text


def predict_sentiment(text: str):
    """Run the sentiment model — mirrors notebook cell 18."""
    try:
        result = sentiment_model(text[:512])[0]   # truncate to model max
        label_raw = result["label"]
        score = round(result["score"], 4)

        if label_raw == "positive":
            sentiment = "Positive"
        elif label_raw == "negative":
            sentiment = "Negative"
        else:
            sentiment = "Neutral"

        return sentiment, score
    except Exception:
        return "Error", 0.0


def analyze_text(text: str, language: str) -> dict:
    """Full pipeline: clean → translate → sentiment — mirrors notebook cell 30."""
    cleaned = clean_text(text)
    translated = translate_to_english(cleaned, language)
    sentiment, confidence = predict_sentiment(translated)
    return {
        "originalText": cleaned,
        "language": language,
        "englishTranslation": translated,
        "predictedSentiment": sentiment,
        "confidenceScore": confidence,
    }


# ---------------------------------------------------------------------------
# Routes
# ---------------------------------------------------------------------------

@app.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "ok", "model": "cardiffnlp/twitter-xlm-roberta-base-sentiment"})


@app.route("/translate", methods=["POST"])
def translate_endpoint():
    """Translation task — clean + translate to English."""
    try:
        data = request.get_json(force=True)
        text = data.get("text", "")
        language = data.get("language", "English")

        if not text.strip():
            return jsonify({"error": "Text is required"}), 400

        cleaned = clean_text(text)
        translated = translate_to_english(cleaned, language)

        return jsonify({
            "task": "Translation",
            "originalText": cleaned,
            "language": language,
            "englishTranslation": translated,
        })
    except Exception as e:
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500


@app.route("/sentiment", methods=["POST"])
def sentiment_endpoint():
    """Sentiment task — clean + translate + sentiment analysis."""
    try:
        data = request.get_json(force=True)
        text = data.get("text", "")
        language = data.get("language", "English")

        if not text.strip():
            return jsonify({"error": "Text is required"}), 400

        result = analyze_text(text, language)
        result["task"] = "Sentiment"
        return jsonify(result)
    except Exception as e:
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500


@app.route("/chat", methods=["POST"])
def chat_endpoint():
    """Chat task — full analysis + contextual summary response."""
    try:
        data = request.get_json(force=True)
        text = data.get("text", "")
        language = data.get("language", "English")

        if not text.strip():
            return jsonify({"error": "Text is required"}), 400

        result = analyze_text(text, language)

        # Build a human-friendly chat response
        sentiment = result["predictedSentiment"]
        confidence = result["confidenceScore"]
        translated = result["englishTranslation"]

        sentiment_desc = {
            "Positive": "expresses a positive sentiment",
            "Negative": "expresses a negative sentiment",
            "Neutral": "appears neutral in sentiment",
        }.get(sentiment, "has an unclear sentiment")

        chat_response = (
            f"Here's my analysis of your {language} text:\n\n"
            f"📝 Original (cleaned): {result['originalText']}\n"
            f"🔄 English translation: {translated}\n\n"
            f"🎯 Sentiment Analysis:\n"
            f"   This text {sentiment_desc}.\n"
            f"   Predicted label: {sentiment}\n"
            f"   Confidence: {confidence * 100:.1f}%\n\n"
        )

        if sentiment == "Positive":
            chat_response += "✅ The text carries a positive tone, indicating approval, happiness, or satisfaction."
        elif sentiment == "Negative":
            chat_response += "⚠️ The text carries a negative tone, indicating disapproval, sadness, or dissatisfaction."
        else:
            chat_response += "ℹ️ The text is neutral — it may be factual, descriptive, or lack strong emotional cues."

        result["task"] = "Chat"
        result["chatResponse"] = chat_response
        return jsonify(result)
    except Exception as e:
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500


# ---------------------------------------------------------------------------
# Entrypoint
# ---------------------------------------------------------------------------
if __name__ == "__main__":
    print(f"[NLP] Starting server on http://localhost:{PORT}")
    app.run(host="0.0.0.0", port=PORT, debug=False)
