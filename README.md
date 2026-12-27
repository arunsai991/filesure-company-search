# Company search

[Open the demo](https://arunsai991.github.io/filesure-company-search/)

Browse 600 fictional company records supplied for the FileSure take-home project. This is a demonstration, not a registry for due diligence.

## Run locally

Open index.html directly in a modern browser. No install, API key, network connection or database is needed. For local HTTP use `python3 -m http.server 8000` from this folder, then open http://localhost:8000.

- Try **Aarohn Agro** to see three records, including two with identical registered names. Choose Telangana and Amalgamated to narrow them to one.
- Try **Everline Foods** for a former name or **U63241UP2023PTC100000** for an exact CIN.
- Open a result to see its previous name, paid-up capital and copy action. Use Escape to clear the query while retaining filters.

## How it works

1. Run `python3 build.py` after changing companies.csv. Python's CSV parser handles quoting. The build checks the expected row and unique number counts and writes data.js. Commit both files together.
2. search.js prepares normalised current names, former names and identifiers once. It folds case, punctuation, spaces and Pvt / Ltd variants. Original values remain available for display.
3. Each input change filters the prepared rows by state and status. Exact CIN wins, followed by exact names, prefixes, substrings, word prefixes and approximate names. Former names carry a one-point penalty. Ties keep alphabetical and then CIN order.
4. Fuzzy comparison counts insertions, deletions, substitutions and adjacent swaps using optimal string alignment distance. Three to six letters allow one edit and longer words allow two. Shorter tokens need literal matches. A full CIN can differ by one edit. Check the visible number before relying on a suggestion.
5. app.js renders 12 results per page using DOM text nodes. No search terms are sent to a service. CSS switches the table-like layout to stacked results on narrow screens.

## Verification and limits

Run `node test.js` with Node 20 or later. It checks every source identifier, registered and former name, all state/status combinations, misspellings, repeated tokens and invalid inputs. Try keyboard navigation, filter reset, pagination and copy in a browser too.

For 600 rows a scan is simple and easy to test. Comparing two words takes time proportional to the product of their lengths. The greedy word matcher may miss ambiguous abbreviations. It does not transliterate or recognise synonyms. For a much larger directory, use a server-side index for identifiers, names and aliases, shortlist candidates before fuzzy scoring and paginate on the server.
