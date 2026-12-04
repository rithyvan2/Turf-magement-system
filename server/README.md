# Server authentication setup

Password-reset codes are sent through SMTP. Add these values to the server's environment (the server loads the repository-level `.env` file):

```env
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-smtp-user
SMTP_PASS=your-smtp-password
SMTP_FROM="TurfKart <no-reply@example.com>"
```

Use `SMTP_SECURE=true` for an SMTP service that requires implicit TLS, commonly on port 465. Password-reset requests return a configuration error until all required SMTP values are set.

Registration creates the account immediately after the submitted details pass validation; no email verification is required. CAPTCHA answers are generated and verified by the server.

After a user solves the login CAPTCHA, the server issues a signed verification token that lets the same browser skip the CAPTCHA for 24 hours. The login password is still required on every login.

## AI intent examples and tests

The assistant's synthetic, privacy-safe intent examples are in `ai/knowledge/intent-examples.json`. `promptExamples` are supplied to Gemini as classification demonstrations; they do not train or fine-tune the model. `evaluationExamples` are regression checks for the deterministic fallback classifier.

Run the focused checks from the `server` directory:

```bash
npm run test:ai
```

When adding examples, use synthetic or anonymized messages, select an intent from the allowlist in `ai/intent.js`, and include entities only when the message states them. Never put passwords, tokens, private booking history, or other personal data in the example file. Current turf listings, prices, availability, reviews, and user bookings must continue to be retrieved from the backend.
