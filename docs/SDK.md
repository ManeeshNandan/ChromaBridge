# Developer toolkit

Use Node 22 or a browser ES module. Import from the repository:

```js
import {simulateHex, checkPair, auditTokens, auditCss, processPixels} from './src/sdk.mjs';
console.log(simulateHex('#dc143c', 'deutan', 1));
console.log(checkPair({name:'Body',foreground:'#172337',background:'#fff',minimum:4.5}));
```

API: simulateHex accepts solid hex, black or white; mode is normal, protan, deutan, tritan or mono; strength is 0–1 (blend, not calibrated severity). checkPair returns normalized colours, ratio, minimum and pass. auditTokens accepts 1–200 named explicit pairs with minimum 3, 4.5 or 7 (default 4.5). auditCss accepts flat rules with explicit color and background-color; unsupported or ambiguous rules are reported as skipped. auditText(text, 'tokens'|'css') parses bounded inputs. exitCode(report) maps failures to 1, incomplete/no coverage to 2, complete passing pairs to 0. processPixels and other exports reuse the application engine; see source and tests for signatures. This is a source SDK, not a published npm package.

CLI:
```sh
node bin/chromabridge.mjs examples/design-tokens.json --json
node bin/chromabridge.mjs examples/contrast.css
```

GitHub Actions example, after checking out a repository containing this toolkit:
```yaml
- uses: actions/setup-node@v4
  with:
    node-version: '22'
- run: node bin/chromabridge.mjs examples/design-tokens.json
```

A failure or skipped coverage fails this gate. It is not a full CSS/HTML parser, browser cascade evaluator or WCAG audit. For actual computed HTML text sampling and visible viewport screenshot simulation, use the unpacked Chromium extension. Web users can paste CSS or explicit pair JSON in Developer Studio. No input code is executed.
