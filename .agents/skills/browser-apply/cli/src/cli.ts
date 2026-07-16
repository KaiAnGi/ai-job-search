import { chromium, type Page, type Browser } from "playwright";
import { readFileSync, existsSync, writeFileSync, unlinkSync } from "fs";
import { resolve, isAbsolute, dirname } from "path";

interface Viewport { width: number; height: number }

interface Step {
  action: string;
  url?: string;
  viewport?: Viewport;
  selector?: string;
  value?: string;
  filepath?: string;
  ms?: number;
  path?: string;
  timeout?: number;
  headless?: boolean;
  wait?: number;
  /** Path to a CAPTCHA flag file directory */
  flag_dir?: string;
  /** JavaScript to evaluate (used by "evaluate" action) */
  script?: string;
  /** Bypass actionability checks (for hidden/covered elements) */
  force?: boolean;
}

let jobDir = "";

process.on("unhandledRejection", (reason) => {
  console.error(JSON.stringify({ error: `Unhandled Rejection: ${reason}` }));
  process.exit(1);
});

process.on("uncaughtException", (err) => {
  console.error(JSON.stringify({ error: `Uncaught Exception: ${err.message}` }));
  process.exit(1);
});

function log(...args: any[]) {
  console.error(...args);
}

function fail(msg: string): never {
  console.error(JSON.stringify({ error: msg }));
  process.exit(1);
}

function cliResolve(p: string): string {
  if (isAbsolute(p)) return resolve(p);
  const cwd = process.cwd();
  // Check from cwd up through 8 levels of parent dirs
  const bases = [cwd];
  for (let i = 1; i <= 8; i++) {
    const parts = Array(i).fill("..").join("/");
    bases.push(resolve(cwd, parts));
  }
  for (const base of bases) {
    const f = resolve(base, p);
    if (existsSync(f)) return f;
  }
  return resolve(cwd, p);
}

async function run(steps: Step[]): Promise<void> {
  let browser: Browser | null = null;
  let page: Page | null = null;

  try {
    for (let i = 0; i < steps.length; i++) {
      const step = steps[i];

      if (!step.action) continue;

      switch (step.action) {
        case "navigate": {
          if (!step.url) fail(`step ${i}: navigate requires url`);
          log(`[browser] launching...`);
          browser = await chromium.launch({
            headless: step.headless === true,
            args: [
              "--no-sandbox",
              "--disable-blink-features=AutomationControlled",
              "--disable-gpu",
              "--disable-dev-shm-usage",
            ],
          });
          const ctx = await browser.newContext({
            viewport: step.viewport ?? { width: 1280, height: 900 },
            locale: "es-ES",
          });
          page = await ctx.newPage();
          log(`[browser] navigating to ${step.url}`);
          await page.goto(step.url, { waitUntil: "domcontentloaded", timeout: step.timeout ?? 30000 });
          log(`[browser] page loaded`);
          break;
        }

        case "fill": {
          if (!page) fail("no active page (run navigate first)");
          if (!step.selector || step.value === undefined) fail(`step ${i}: fill requires selector and value`);
          const $fill = page.locator(step.selector);
          await $fill.waitFor({ state: step.force ? "attached" : "visible", timeout: step.timeout ?? 10000 });
          await $fill.fill(step.value, { force: !!step.force });
          log(`[browser] filled ${step.selector} = "${step.value}"`);
          break;
        }

        case "click": {
          if (!page) fail("no active page");
          if (!step.selector) fail(`step ${i}: click requires selector`);
          const $click = page.locator(step.selector);
          await $click.waitFor({ state: step.force ? "attached" : "visible", timeout: step.timeout ?? 10000 });
          await $click.click({ force: !!step.force });
          log(`[browser] clicked ${step.selector}`);
          if (step.wait) await page.waitForTimeout(step.wait);
          break;
        }

        case "evaluate": {
          if (!page) fail("no active page");
          if (!step.script) fail(`step ${i}: evaluate requires script`);
          const result = await page.evaluate(step.script);
          if (result !== undefined && result !== null) {
            log(`[browser] evaluate result: ${JSON.stringify(result).substring(0, 500)}`);
          }
          log(`[browser] evaluate: ${step.script.substring(0, 100)}`);
          break;
        }

        case "upload": {
          if (!page) fail("no active page");
          if (!step.selector || !step.filepath) fail(`step ${i}: upload requires selector and filepath`);
          const fp = cliResolve(step.filepath);
          if (!existsSync(fp)) fail(`file not found: ${fp}`);
          const input = page.locator(step.selector);
          await input.setInputFiles(fp);
          log(`[browser] uploaded ${fp}`);
          break;
        }

        case "wait": {
          if (!page) fail("no active page");
          const ms = step.ms ?? 2000;
          log(`[browser] waiting ${ms}ms`);
          await page.waitForTimeout(ms);
          break;
        }

        case "wait_selector": {
          if (!page) fail("no active page");
          if (!step.selector) fail(`step ${i}: wait_selector requires selector`);
          await page.waitForSelector(step.selector, { timeout: step.timeout ?? 15000 });
          log(`[browser] selector appeared: ${step.selector}`);
          break;
        }

        case "select": {
          if (!page) fail("no active page");
          if (!step.selector || step.value === undefined) fail(`step ${i}: select requires selector and value`);
          const $sel = page.locator(step.selector);
          await $sel.waitFor({ state: step.force ? "attached" : "visible", timeout: step.timeout ?? 10000 });
          await $sel.selectOption(step.value, { force: !!step.force });
          log(`[browser] selected ${step.value} on ${step.selector}`);
          break;
        }

        case "extract": {
          if (!page) fail("no active page");
          const text = step.selector
            ? await page.locator(step.selector).innerText()
            : await page.evaluate(() => document.body.innerText);
          console.log(text);
          break;
        }

        case "screenshot": {
          if (!page) fail("no active page");
          const fname = step.path ?? `screenshot_${Date.now()}.png`;
          await page.screenshot({ path: fname, fullPage: true });
          log(`[browser] screenshot: ${fname}`);
          break;
        }

        case "captcha": {
          if (!page) fail("no active page");
          const shotName = step.path ?? `captcha_${Date.now()}.png`;
          await page.screenshot({ path: shotName, fullPage: true });
          log(`[browser] ⚠ CAPTCHA DETECTED ⚠`);
          log(`[browser] Screenshot saved: ${shotName}`);
          log(`[browser] Solve the CAPTCHA in the browser window.`);

          // If flag_dir is set, write a pending flag and wait for done flag
          const flagDir = step.flag_dir || jobDir;
          if (flagDir && existsSync(flagDir)) {
            const pendingFlag = resolve(flagDir, "captcha_pending.flag");
            const doneFlag = resolve(flagDir, "captcha_done.flag");
            writeFileSync(pendingFlag, Date.now().toString(), "utf-8");
            log(`[browser] CAPTCHA flag written: ${pendingFlag}`);
            log(`[browser] Waiting for ${doneFlag} to appear...`);

            // Poll until done flag appears
            while (!existsSync(doneFlag)) {
              await new Promise((r) => setTimeout(r, 1000));
            }

            // Cleanup flags
            try { unlinkSync(pendingFlag); } catch {}
            try { unlinkSync(doneFlag); } catch {}
            log(`[browser] CAPTCHA resolved, continuing...`);
          } else {
            // Fallback: wait 5 minutes
            log(`[browser] No flag_dir set, waiting 5 minutes...`);
            await page.waitForTimeout(300000);
          }
          break;
        }

        case "close": {
          if (browser) await browser.close();
          browser = null;
          page = null;
          log(`[browser] closed`);
          break;
        }

        default:
          fail(`unknown action: ${step.action}`);
      }
    }
  } finally {
    if (browser) await browser.close().catch(() => {});
  }
}

// --- main ---
const stepsFile = process.argv[2];
if (!stepsFile) {
  console.error("Uso: node src/cli.ts <steps.json>");
  console.error("");
  console.error("Crea un archivo JSON con los pasos a ejecutar. Ejemplo:");
  console.error('[ { "action": "navigate", "url": "https://...", "headless": false }, ... ]');
  process.exit(1);
}

const fp = cliResolve(stepsFile);
if (!existsSync(fp)) fail(`archivo no encontrado: ${fp}`);

// Set jobDir to the directory containing the steps file
jobDir = dirname(fp);

let steps: Step[];
try {
  const raw = readFileSync(fp, "utf-8");
  steps = JSON.parse(raw.replace(/^\uFEFF/, ""));
  if (!Array.isArray(steps)) fail("el archivo debe contener un array JSON");
} catch (e: any) {
  fail(`error al leer el archivo: ${e.message}`);
}

run(steps).catch((e) => fail(e.message));
