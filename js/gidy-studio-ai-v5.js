/* GIDY STUDIO AI V5 ADD-ON
   Connects existing AI Slides button and adds a full Translate workspace.
*/
(() => {
  "use strict";

  const API = "https://bold-smoke-695fgidy-ai-backend.gidynega.workers.dev";
  window.GIDY_AI_API_URL = API + "/generate-slides";

  document.addEventListener("DOMContentLoaded", () => {
    const $ = (selector, root = document) => root.querySelector(selector);

    // The existing AI Slides generator already reads this URL and expects
    // { slides: [...] }, which the V5 endpoint returns.
    const slideButton = $("#generateAISlides");
    if (slideButton) {
      slideButton.dataset.gidyAiProvider = "Gemini";
      slideButton.title = "Generate slides with Gemini AI";
    }

    // The existing editor sends aiAudienceStyle to its backend hook.
    // Mirror the selected design template into that field so the V5
    // endpoint receives the user's actual template choice.
    let audienceStyle = $("#aiAudienceStyle");
    if (!audienceStyle) {
      audienceStyle = document.createElement("select");
      audienceStyle.id = "aiAudienceStyle";
      audienceStyle.hidden = true;
      audienceStyle.innerHTML = `
        <option value="mint-pro">Mint Professional</option>
        <option value="dark-tech">Dark Technology</option>
        <option value="sunset-story">Sunset Story</option>
        <option value="violet-academic">Violet Academic</option>
        <option value="minimal-quote">Minimal Quote</option>`;
      document.body.appendChild(audienceStyle);
    }
    const templatePicker = $("#aiSlideTemplate");
    if (templatePicker) {
      audienceStyle.value = templatePicker.value || "mint-pro";
      templatePicker.addEventListener("change", () => {
        audienceStyle.value = templatePicker.value;
      });
    }

    const style = document.createElement("style");
    style.textContent = `
      #gidyTranslateScreen{position:fixed;inset:0;z-index:100500;background:#0b1020;color:#eef4ff;overflow:auto;padding:0 0 28px;font-family:inherit}
      #gidyTranslateScreen[hidden]{display:none}
      #gidyTranslateScreen .gt-head{position:sticky;top:0;z-index:2;display:flex;align-items:center;gap:14px;padding:16px;background:#101a2d;border-bottom:1px solid #283954}
      #gidyTranslateScreen .gt-head button,#gidyTranslateScreen button{border:1px solid #344968;border-radius:12px;background:#17243b;color:#f5f8ff;padding:11px 15px;font:inherit}
      #gidyTranslateScreen .gt-wrap{max-width:850px;margin:22px auto;padding:0 16px}
      #gidyTranslateScreen .gt-card{background:#111c30;border:1px solid #2b3c5b;border-radius:20px;padding:18px;margin-top:16px}
      #gidyTranslateScreen textarea{width:100%;min-height:190px;resize:vertical;background:#0a1324;color:#f4f7ff;border:1px solid #344968;border-radius:13px;padding:14px;font:inherit;box-sizing:border-box}
      #gidyTranslateScreen select{width:100%;padding:13px;background:#0a1324;color:#f4f7ff;border:1px solid #344968;border-radius:12px;margin:8px 0 16px}
      #gidyTranslateScreen label{display:block;font-weight:650;margin:14px 0 5px}
      #gidyTranslateScreen .gt-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px}
      #gidyTranslateScreen .gt-primary{width:100%;margin-top:16px;background:linear-gradient(100deg,#246c91,#6553a7);border:0;font-weight:700}
      #gidyTranslateScreen .gt-result{white-space:pre-wrap;overflow-wrap:anywhere;min-height:90px;line-height:1.65;color:#e6efff}
      #gidyTranslateScreen .gt-muted{color:#9eacc5;font-size:13px}
      #gidyTranslateScreen .gt-actions{display:flex;gap:10px;flex-wrap:wrap;margin-top:12px}
      @media(max-width:560px){#gidyTranslateScreen .gt-grid{grid-template-columns:1fr}}
    `;
    document.head.appendChild(style);

    const screen = document.createElement("section");
    screen.id = "gidyTranslateScreen";
    screen.hidden = true;
    screen.innerHTML = `
      <header class="gt-head">
        <button type="button" id="gidyTranslateBack">← Back</button>
        <div><strong>Gidy Studio Translate</strong><div class="gt-muted">Gemini-powered translation workspace</div></div>
      </header>
      <main class="gt-wrap">
        <div class="gt-card">
          <h1>Translate your text</h1>
          <p class="gt-muted">Translate between languages while preserving meaning, structure and tone.</p>
          <label for="gidyTranslateSource">Source text</label>
          <textarea id="gidyTranslateSource" placeholder="Paste or type the text you want to translate..."></textarea>
          <div class="gt-grid">
            <div><label for="gidyTranslateFrom">From</label>
              <select id="gidyTranslateFrom">
                <option value="auto-detect">Auto-detect language</option>
                <option>English</option><option>Afaan Oromoo</option><option>Amharic</option>
                <option>Arabic</option><option>French</option><option>Spanish</option>
                <option>Swahili</option><option>Somali</option><option>German</option>
                <option>Chinese</option><option>Hindi</option><option>Turkish</option>
              </select>
            </div>
            <div><label for="gidyTranslateTo">Translate into</label>
              <select id="gidyTranslateTo">
                <option>Afaan Oromoo</option><option>English</option><option>Amharic</option>
                <option>Arabic</option><option>French</option><option>Spanish</option>
                <option>Swahili</option><option>Somali</option><option>German</option>
                <option>Chinese</option><option>Hindi</option><option>Turkish</option>
              </select>
            </div>
          </div>
          <label for="gidyTranslateTone">Translation style</label>
          <select id="gidyTranslateTone">
            <option value="preserve the original tone">Preserve original tone</option>
            <option value="formal and professional">Formal / professional</option>
            <option value="natural and conversational">Natural / conversational</option>
            <option value="academic">Academic</option>
            <option value="simple and easy to understand">Simple language</option>
          </select>
          <button type="button" class="gt-primary" id="gidyTranslateRun">✦ Translate with Gemini</button>
          <p id="gidyTranslateStatus" class="gt-muted" aria-live="polite"></p>
        </div>
        <div class="gt-card">
          <h2>Translation result</h2>
          <div id="gidyTranslateResult" class="gt-result">Your translation will appear here.</div>
          <div class="gt-actions">
            <button type="button" id="gidyTranslateCopy">Copy translation</button>
            <button type="button" id="gidyTranslateUse">Use as source</button>
            <button type="button" id="gidyTranslateClear">Clear</button>
          </div>
        </div>
      </main>`;
    document.body.appendChild(screen);

    const home = $("#homeScreen");
    const bottomNav = $(".home-bottom-nav");
    const newSheet = $("#newSheet");
    const otherWorkspaces = [
      "#docsScreen", "#sheetsScreen", "#pdfScreen", "#resumeScreen",
      "#txtScreen", "#scanScreen", "#aiGeneratorScreen", "#templateScreen"
    ].map(selector => $(selector)).filter(Boolean);

    let previous = [];

    function openTranslate() {
      previous = [
        home, bottomNav, newSheet,
        $(".top"), $(".layout"), $(".bottom"),
        ...otherWorkspaces
      ].filter(Boolean).map(element => ({
        element,
        hidden: element.hidden,
        display: element.style.display,
        hadOpen: element.classList.contains("open")
      }));

      previous.forEach(item => {
        item.element.hidden = true;
        item.element.style.display = "none";
        item.element.classList.remove("open");
      });

      screen.hidden = false;
      screen.style.display = "block";
      window.scrollTo(0, 0);
      $("#gidyTranslateSource").focus();
    }

    function closeTranslate() {
      screen.hidden = true;
      screen.style.display = "none";
      previous.forEach(item => {
        item.element.hidden = item.hidden;
        item.element.style.display = item.display;
        if (item.hadOpen) item.element.classList.add("open");
      });
      previous = [];
      window.scrollTo(0, 0);
    }

    // Capture phase prevents the old generic tool launcher from intercepting Translate.
    document.addEventListener("click", event => {
      const button = event.target.closest('[data-tool="Translate"]');
      if (!button) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      openTranslate();
    }, true);

    $("#gidyTranslateBack").addEventListener("click", closeTranslate);

    $("#gidyTranslateRun").addEventListener("click", async () => {
      const sourceText = $("#gidyTranslateSource").value.trim();
      const status = $("#gidyTranslateStatus");
      const resultBox = $("#gidyTranslateResult");
      const button = $("#gidyTranslateRun");

      if (!sourceText) {
        status.textContent = "Enter text to translate.";
        return;
      }

      button.disabled = true;
      status.textContent = "Translating with Gemini...";
      resultBox.textContent = "";

      try {
        const response = await fetch(API + "/translate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            text: sourceText,
            sourceLanguage: $("#gidyTranslateFrom").value,
            targetLanguage: $("#gidyTranslateTo").value,
            tone: $("#gidyTranslateTone").value
          })
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok || !data.success) {
          throw new Error(data.error || `Translation failed (${response.status}).`);
        }
        resultBox.textContent = data.translatedText || data.translation || "";
        status.textContent = "Translation completed.";
      } catch (error) {
        status.textContent = error.message;
      } finally {
        button.disabled = false;
      }
    });

    $("#gidyTranslateCopy").addEventListener("click", async () => {
      const value = $("#gidyTranslateResult").textContent.trim();
      if (!value || value === "Your translation will appear here.") return;
      try {
        await navigator.clipboard.writeText(value);
        $("#gidyTranslateStatus").textContent = "Translation copied.";
      } catch (_) {
        $("#gidyTranslateStatus").textContent = "Copy is unavailable in this browser.";
      }
    });

    $("#gidyTranslateUse").addEventListener("click", () => {
      const value = $("#gidyTranslateResult").textContent.trim();
      if (value && value !== "Your translation will appear here.") {
        $("#gidyTranslateSource").value = value;
        $("#gidyTranslateStatus").textContent = "Translation moved into the source box.";
      }
    });

    $("#gidyTranslateClear").addEventListener("click", () => {
      $("#gidyTranslateSource").value = "";
      $("#gidyTranslateResult").textContent = "Your translation will appear here.";
      $("#gidyTranslateStatus").textContent = "";
    });

    console.log("Gidy Studio Gemini AI integration loaded.");
  });
})();
