# CSV Cleaner

A browser tool that tidies messy CSV files. The file never leaves your device.

- Tidies extra spaces, removes empty rows and duplicates, and fills blanks
- Shows a preview and a count of every change
- Downloads the clean file
- No libraries: plain JavaScript, HTML and CSS

## Run it

```
python3 -m http.server 8000
```

Then open http://localhost:8000. It needs a local server because it uses JavaScript modules.

## Test it

Needs Node 20 or newer.

```
npm test
```

## How it works

`cleaner.js` parses, cleans and exports the data and knows nothing about the page, so it can be tested on its own. `app.js` connects it to the page.

**Limits:** it expects commas as separators and loads the whole file into memory.
