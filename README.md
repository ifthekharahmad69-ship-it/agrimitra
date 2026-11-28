# AgriMitra AI

Your Intelligent Farming Companion: multilingual rice disease detection with a verified-knowledge assistant.

- `frontend/`: Next.js 16, React 19, TypeScript, Tailwind 4 (PWA)
- `backend/`: FastAPI, PyTorch EfficientNet-B0, Groq (chat), Sarvam (voice)
- `database/`: Supabase schema, Row Level Security policies, starter knowledge seed
- `docs/`: setup, API reference, development checklist

Start with `docs/setup.md`. See `docs/CHECKLIST.md` for what is verified and what is not.

## Honest limits
- Predictions are model output from a photo, not confirmed diagnoses. The 93.90% figure is validation accuracy on the training dataset's held-out split, not independently verified field accuracy.
- The seeded disease knowledge is general background and unverified. Management recommendations are empty until you fill them from a cited source.
- The app does not run the model offline. The PWA installs the app shell only.
- The optional 3D avatar (Three.js) is not built.
