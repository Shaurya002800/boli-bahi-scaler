# Boli Bahi · बोली बही
A voice sales daybook for a single shop counter. Scaler × Wispr, Livelihoods and small business.

Run `docker compose up --build` and visit http://localhost:3000. No keys or account required. For local development run `python3 -m http.server 3000` here.

Choose English or Hindi, start the microphone and say “Tea forty rupees cash” or “चाय ४० रुपये नकद”. Check the slip and say “save” or “जमा करो”. To correct the amount, speak the whole sale again before saving. Stop the microphone after use. Type into the transcript field or dictate there with Wispr Flow when browser recognition is unavailable.

The prototype accepts one item, final price and payment method. It does not verify a payment or maintain inventory. Currency uses integer paise. Sales persist in local browser storage, visible to anyone with access to that browser profile. Clearing site data removes the ledger. Browser speech recognition may use an external service and require network access, microphone permission and HTTPS or localhost. Audio is not recorded by this application. English and Hindi number-word support is limited; use digits for complex amounts.

Run parser checks with `node --test ledger.test.mjs`.
