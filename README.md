# Email Writer Assistant

A Chrome extension that adds an **AI Reply** button to Gmail compose windows and requests a draft reply from a local Spring Boot API.

## Requirements

- Google Chrome
- The companion Spring Boot API running at `http://localhost:8080`
- The API endpoint `POST /api/email/generate`, accepting JSON with `content` and `tone` fields and returning the generated reply as plain text

## Install the extension

1. Start the companion API on port `8080`.
2. Open `chrome://extensions` in Chrome and turn on **Developer mode**.
3. Choose **Load unpacked** and select this project folder.
4. Open or refresh Gmail. The **AI Reply** button appears in the compose toolbar.

## Project files

- `manifest.json` — Chrome extension manifest and permissions
- `content.js` — Finds email content, calls the API, and inserts the generated reply
- `content.css` — Extension styles
- `hello_extensions.png` — Extension icon

## Notes

The extension sends the email text and selected tone to the local API. The backend and any API credentials are managed separately and are not included in this repository.
