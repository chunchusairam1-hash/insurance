---
description: Full project scan & auto‑fix syntax / lint issues
---

1. **Compile check** – run TypeScript compiler to collect errors.
   ```
   npx tsc --noEmit
   ```
   // turbo-all (auto‑run)c
2. **Parse errors** – extract file paths, line numbers, and error messages from the compiler output.
3. **Apply fixes** – for each error:
   - If the error is `TS1128` or `TS1005` and mentions a missing `,`, `)`, `}` or quote, edit the file with `replace_file_content` to insert the missing token.
   - If the error involves malformed `require('react').createElement` props, replace the object literal with a correctly quoted version, e.g.
     ```ts
     require('react').createElement('div', { "data-testid": "my-id" }, 'Content')
     ```
   - If the error is an unterminated string, close the string with the appropriate quote.
4. **Run ESLint auto‑fix** to clean up formatting and style issues.
   ```
   npx eslint . --ext .ts,.tsx --fix
   ```
   // turbo-all (auto‑run)
5. **Re‑run tests** to verify all issues are resolved.
   ```
   npm test --silent
   ```
   // turbo-all (auto‑run)
6. **Report** – if any errors remain, output the remaining failures for manual review.