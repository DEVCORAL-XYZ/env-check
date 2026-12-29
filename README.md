# env-check

Compares `.env` with `.env.example` and tells you which settings are missing, before your app fails because of one. It only prints key names, never values.

Needs Node.js 22 or newer. No packages to install.

```sh
node env-check.mjs                          # .env and .env.example in this folder
node env-check.mjs .env.production .env.example
```

| Result | Meaning | Fails |
| --- | --- | --- |
| `MISSING` | In the example but not in your file | Yes |
| `EMPTY` | Has a value in the example but not in your file | Yes |
| `TRACKED` | Your env file is committed to git | Yes |
| `UNDOCUMENTED` | In your file but not in the example | No |

The exit code is 0 when all is well, 1 when a check fails and 2 when a file cannot be read.

Run the tests with `npm test`.
