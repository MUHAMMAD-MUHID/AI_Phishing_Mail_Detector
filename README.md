🛡️ Phishing Detection using AI

AI-powered system for detecting phishing emails by analyzing email text and URLs using Machine Learning & NLP.

Built as an academic + practical cybersecurity project.

✨ What it Does

Scans email content

Detects phishing attempts

Returns prediction + confidence

Designed to plug into email clients via API

🧠 AI Approach

Supervised ML (Binary Classification)

NLP for email text analysis

TF-IDF vectorization

Confidence-based prediction

Legitimate (0)  |  Phishing (1)

🏗️ System Flow
Email
 → Preprocess
 → Feature Extraction
 → ML Model
 → Prediction

⚙️ Tech Stack

Python

Flask

Scikit-learn

TF-IDF (NLP)

🔍 Core Logic
X = vectorizer.transform([email_text])
label = model.predict(X)
score = model.predict_proba(X)

🚀 Run Locally
git clone https://github.com/your-username/phishing-detection-ai
cd phishing-detection-ai
pip install -r requirements.txt
python app.py


API:

http://localhost:5000

📡 Example Request
{
  "text": "Your account will be locked. Verify now."
}

🔮 Roadmap

Sentence embeddings

Transformer models

URL intelligence

Browser / Gmail integration

🎓 Academic Scope

Artificial Intelligence

Machine Learning

NLP

Cybersecurity

⭐ Minimal, modular, and research-oriented.