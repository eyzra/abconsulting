(() => {
  const config = window.AB_CMS_CONFIG || {};
  const $ = (selector) => document.querySelector(selector);
  const setupPanel = $("#setup-panel");
  const loginPanel = $("#login-panel");
  const workspace = $("#workspace");
  const form = $("#editor-form");
  const list = $("#record-list");
  const message = $("#workspace-message");
  const sections = {
    cms_pages: { title: "Pages", table: "cms_pages" },
    cms_publications: { title: "Research", table: "cms_publications" },
    cms_indicators: { title: "Indicators", table: "cms_indicators" }
  };
  let client;
  let section = "cms_pages";
  let current = null;
  let records = [];

  if (!config.supabaseUrl || !config.supabaseAnonKey || !window.supabase?.createClient) {
    setupPanel.hidden = false;
    return;
  }

  client = window.supabase.createClient(config.supabaseUrl, config.supabaseAnonKey, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
  });

  const fields = {
    cms_pages: [
      ["title", "Title", "text", true], ["slug", "Slug", "text", true],
      ["summary", "Summary", "textarea"], ["body_markdown", "Page content (Markdown)", "textarea"],
      ["status", "Status", "status"], ["metadata", "Metadata (JSON)", "json"]
    ],
    cms_publications: [
      ["publication", "Publication", "publication", true], ["title", "Title", "text", true],
      ["slug", "Slug", "text", true], ["dek", "Short summary", "textarea"],
      ["body_markdown", "Article (Markdown)", "textarea"], ["issue", "Issue", "text"],
      ["published_on", "Publication date", "date"], ["reading_minutes", "Reading time (minutes)", "number"],
      ["tags", "Tags (comma separated)", "text"], ["status", "Status", "status"],
      ["metadata", "Metadata (JSON)", "json"]
    ],
    cms_indicators: [
      ["key", "Key", "text", true], ["label", "Label", "text", true],
      ["value", "Current value", "text", true], ["as_of", "As of", "text"],
      ["direction", "Direction", "direction"], ["good_direction", "Favourable direction", "direction"],
      ["labels", "Chart labels (JSON array)", "json-array"], ["series", "Chart values (JSON array)", "json-array"],
      ["source", "Source", "text"], ["note", "Note", "text"]
    ]
  };

  function say(text, where = message) { where.textContent = text || ""; }
  function escapeText(value) { return String(value ?? ""); }

  async function showSession(session) {
    if (!session) {
      workspace.hidden = true;
      $("#user-tools").hidden = true;
      loginPanel.hidden = false;
      return;
    }
    const { data, error } = await client.from("cms_admins").select("user_id").eq("user_id", session.user.id).maybeSingle();
    if (error || !data) {
      await client.auth.signOut();
      loginPanel.hidden = false;
      say("This account does not have CMS administrator access. Ask an administrator to provision it.", $("#login-message"));
      return;
    }
    loginPanel.hidden = true;
    workspace.hidden = false;
    $("#user-tools").hidden = false;
    $("#user-email").textContent = session.user.email || "Signed in";
    await loadRecords();
  }

  async function loadRecords() {
    say("Loading.");
    list.replaceChildren();
    const orderColumn = section === "cms_indicators" ? "key" : "updated_at";
    let query = client.from(sections[section].table).select("*").order(orderColumn, { ascending: section === "cms_indicators" });
    const { data, error } = await query;
    if (error) { say(`Could not load ${sections[section].title.toLowerCase()}: ${error.message}`); return; }
    records = data || [];
    $("#list-title").textContent = sections[section].title;
    if (!records.length) {
      const empty = document.createElement("p"); empty.className = "empty-state";
      empty.textContent = "Nothing here yet. Create the first item."; list.append(empty);
    }
    records.forEach((record) => {
      const button = document.createElement("button");
      button.type = "button"; button.className = `record${current?.id === record.id || current?.key === record.key ? " is-active" : ""}`;
      const title = document.createElement("strong"); title.textContent = record.title || record.label || record.slug || record.key;
      const meta = document.createElement("small"); meta.textContent = section === "cms_indicators" ? record.value : `${record.status || "indicator"} � ${record.slug || record.key}`;
      button.append(title, meta); button.addEventListener("click", () => openRecord(record)); list.append(button);
    });
    say("");
  }

  function inputFor([key, label, type, required]) {
    const wrapper = document.createElement("label"); wrapper.textContent = label;
    let input;
    if (["textarea", "json", "json-array"].includes(type)) {
      input = document.createElement("textarea");
      if (type === "json" || type === "json-array") input.dataset.json = type;
    } else {
      input = document.createElement("input");
      input.type = ["date", "number"].includes(type) ? type : "text";
      if (type === "number") input.min = "1";
    }
    input.name = key; input.dataset.field = key; input.required = Boolean(required);
    if (type === "status" || type === "publication" || type === "direction") {
      const select = document.createElement("select"); select.name = key; select.dataset.field = key; select.required = Boolean(required);
      const options = type === "status" ? ["draft", "review", "published", "archived"] : type === "publication" ? ["clear-signal", "beyond-the-model"] : ["up", "down", "flat"];
      options.forEach((value) => { const opt = document.createElement("option"); opt.value = value; opt.textContent = value.replaceAll("-", " ").replace(/\b\w/g, (c) => c.toUpperCase()); select.append(opt); });
      input = select;
    }
    wrapper.append(input);
    if (type === "json" || type === "json-array") {
      const hint = document.createElement("small"); hint.className = "field-hint"; hint.textContent = type === "json" ? "Enter a JSON object." : "Enter a JSON array, for example [\"Jan\", \"Feb\"]."; wrapper.append(hint);
    }
    return wrapper;
  }

  function openRecord(record = null) {
    current = record;
    $("#editor-empty").hidden = true; form.hidden = false; form.replaceChildren();
    fields[section].forEach((field) => form.append(inputFor(field)));
    const actions = document.createElement("div"); actions.className = "editor-actions";
    const save = document.createElement("button"); save.type = "submit"; save.className = "button"; save.textContent = record ? "Save changes" : "Create draft";
    actions.append(save);
    if (record && section !== "cms_indicators") {
      const archive = document.createElement("button"); archive.type = "button"; archive.className = "button button--secondary"; archive.textContent = record.status === "archived" ? "Restore draft" : "Archive";
      archive.addEventListener("click", () => archiveRecord(record)); actions.append(archive);
    }
    form.append(actions);
    fields[section].forEach(([key, , type]) => {
      const el = form.elements.namedItem(key); if (!el || !record) return;
      let value = record[key];
      if (type === "json") value = JSON.stringify(value || {}, null, 2);
      if (type === "json-array") value = JSON.stringify(value || [], null, 2);
      if (key === "tags" && Array.isArray(value)) value = value.join(", ");
      el.value = escapeText(value);
    });
    say("");
  }

  function formRecord() {
    const result = {};
    for (const [key, , type] of fields[section]) {
      const field = form.elements.namedItem(key); if (!field) continue;
      let value = field.value.trim();
      if (type === "json" || type === "json-array") {
        try { value = JSON.parse(value || (type === "json" ? "{}" : "[]")); }
        catch { throw new Error(`${key} must contain valid JSON.`); }
        if (type === "json" && (!value || Array.isArray(value) || typeof value !== "object")) throw new Error("Metadata must be a JSON object.");
        if (type === "json-array" && !Array.isArray(value)) throw new Error(`${key} must be a JSON array.`);
      } else if (key === "tags") value = value ? value.split(",").map((tag) => tag.trim()).filter(Boolean) : [];
      else if (type === "number") value = value ? Number(value) : null;
      if (value !== "" && value !== null) result[key] = value;
    }
    if (section !== "cms_indicators") result.updated_by = (awaitSession?.user?.id) || null;
    return result;
  }

  let awaitSession = null;
  async function saveRecord(event) {
    event.preventDefault();
    try {
      const values = formRecord();
      if (section !== "cms_indicators" && !current) values.created_by = awaitSession?.user?.id || null;
      const key = section === "cms_indicators" ? "key" : "id";
      if (current) values[key] = current[key];
      const { data, error } = await client.from(sections[section].table).upsert(values).select().single();
      if (error) throw error;
      current = data; openRecord(data); await loadRecords(); say("Saved. Published items are available to the public; drafts stay private.");
    } catch (error) { say(error.message || "Could not save this item."); }
  }

  async function archiveRecord(record) {
    const status = record.status === "archived" ? "draft" : "archived";
    const { error } = await client.from(sections[section].table).update({ status }).eq("id", record.id);
    if (error) { say(error.message); return; }
    current = { ...record, status }; await loadRecords(); openRecord(current); say(status === "archived" ? "Archived." : "Restored as a draft.");
  }

  $("#login-form").addEventListener("submit", async (event) => {
    event.preventDefault(); say("Signing in.", $("#login-message"));
    const values = new FormData(event.currentTarget);
    const { data, error } = await client.auth.signInWithPassword({ email: values.get("email"), password: values.get("password") });
    if (error) { say(error.message, $("#login-message")); return; }
    awaitSession = data.session; say(""); await showSession(data.session);
  });
  $("#sign-out").addEventListener("click", async () => { await client.auth.signOut(); current = null; awaitSession = null; await showSession(null); });
  $("#new-record").addEventListener("click", () => openRecord(null));
  $("#refresh-list").addEventListener("click", loadRecords);
  $("#sections").addEventListener("click", async (event) => {
    const button = event.target.closest("[data-section]"); if (!button) return;
    section = button.dataset.section; current = null;
    document.querySelectorAll(".tab").forEach((tab) => tab.classList.toggle("is-active", tab === button));
    $("#editor-empty").hidden = false; form.hidden = true; await loadRecords();
  });
  form.addEventListener("submit", saveRecord);
  client.auth.onAuthStateChange((_event, session) => { awaitSession = session; void showSession(session); });
  client.auth.getSession().then(({ data }) => { awaitSession = data.session; void showSession(data.session); });
})();

