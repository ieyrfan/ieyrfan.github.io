(() => {
  "use strict";

  const $ = (selector, context = document) => context.querySelector(selector);
  const $$ = (selector, context = document) => Array.from(context.querySelectorAll(selector));
  const root = document.documentElement;
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const github = "https://github.com/ieyrfan/";

  /* ---------- Content ---------- */

  const projects = {
    "threat-nexus": {
      name: "FunCloud",
      lede: "A honeypot on AWS that catches SSH attackers, works out what they’re doing and blocks them.",
      made: "Final year project. EC2, Lambda, DynamoDB, EventBridge, Flask and Chart.js.",
      site: ["https://funcloudsoc.my", "Live SOC (sign-in only)"],
      source: "Threat-Nexus-XDR-Enterprise-Cloud-Cybersecurity-Platform",
      body: [
        ["The problem", "Spotting an attack is only the start. Someone still has to read the log, decide what it means, block the source and tell the team. I wanted to see how much of that could happen without a person."],
        ["How it works", "I generate attack traffic from Kali Linux. Cowrie, an SSH honeypot, records it. A detection engine checks each event against ten attack rules, and EventBridge starts the response when one matches. The source IP is blocked, and alerts go out through SNS and Telegram.", "A Flask dashboard with Chart.js shows what was seen and what was done about it."],
        ["The hard part", "Automatic blocking has to be fast, but it also has to be explainable. Detection, response and notification are separate steps, so I can always see why something was blocked."],
        ["Result", "The whole path runs end to end, from the first login attempt to the Telegram alert. It also monitors this website."],
        ["What I learned", "A detection that doesn’t lead to an action, some evidence and a clear final state isn’t much use to anyone."]
      ]
    },
    "data-governance": {
      name: "IFHX DataSentinel",
      lede: "Upload a document and get the same file back with the personal data covered.",
      made: "Lambda, API Gateway, Textract, DynamoDB, CloudWatch, SNS and FastAPI.",
      site: ["https://ifhx.my", "IFHX, the team behind it"],
      source: "cloud-data-governance",
      flow: ["Document in", "Read text or OCR", "Find personal data", "Redact or keep", "Read it again", "Protected file out"],
      body: [
        ["The problem", "Files with IC numbers, phone numbers and addresses get shared all the time, usually with nobody checking what’s inside them."],
        ["How it works", "The engine looks for 21 categories of sensitive data, including Malaysian NRIC numbers. Each category can be set to redact or keep. Scanned pages go through Textract first.", "Files are processed in memory. The app doesn’t store the original or the protected copy."],
        ["The hard part", "OCR makes mistakes, so a file can look redacted when it isn’t. The output is read again before it’s released. If the check fails, no file is returned."],
        ["Result", "Selected for a demo booth in the Developer Community Zone at AWS Cloud & AI Day Malaysia, KLCC, on 4 November 2026."],
        ["What I learned", "Decide how sensitive data gets classified and what happens when something goes wrong before the first file arrives."]
      ]
    },
    cspm: {
      name: "Cloud security posture audit",
      lede: "Scans an AWS account against the CIS benchmark, fixes what it can and scans again.",
      made: "Terraform, Prowler, Python and GitHub Actions. Benchmark: CIS AWS Foundations v1.2.0.",
      source: "Cloud-Security-Posture-Audit",
      bars: [["42%", "Before"], ["87%", "After"]],
      body: [
        ["The problem", "Security scanners are good at producing long lists. Fixing the list and proving it stayed fixed usually happens somewhere else, if it happens."],
        ["How it works", "Prowler and a set of Python checks scan the account. Terraform applies the fixes, such as blocking public S3 access, encrypting storage and tightening IAM policies. GitHub Actions keeps the checks running in the pipeline."],
        ["The hard part", "Not every finding matters equally. I had to rank them so the first fixes were the ones that lowered real risk."],
        ["Result", "CIS compliance rose from 42% to 87%. 43 of 55 findings were fixed, including all 12 critical ones."],
        ["What I learned", "A score means something only when you can trace it to a control, a code change and a repeat scan."]
      ]
    },
    omniverse: {
      name: "Omniverse",
      lede: "A web app in one AWS region, with a small standby site in another that can take over.",
      made: "Terraform, Route 53, RDS, AWS Backup, Python and Boto3.",
      source: "omniverse-cloud-dr",
      flow: ["Primary region fails", "Health check notices", "Alarm sends the runbook", "Database replica promoted", "Standby servers scale up", "DNS moves traffic"],
      body: [
        ["The problem", "An app that lives in one region has no answer when that region fails. A recovery plan nobody has tested isn’t much better."],
        ["How it works", "Each region has a load balancer and an Auto Scaling group, built from the same Terraform module. The database has a read replica in the second region, and daily backups are copied there too.", "When the primary’s health check fails, a CloudWatch alarm sends the runbook through SNS and Lambda. Python scripts promote the replica and scale up the standby. They run as dry runs unless you confirm."],
        ["Security", "The database sits in private subnets with encryption on and its password in Secrets Manager. Web servers can only be reached through the load balancer, and IMDSv2 is enforced."],
        ["The hard part", "Route 53 keeps sending traffic to the primary while both sites are unhealthy, so the standby has to be up before DNS moves. Promoting a replica is also one-way, which makes going back a planned job."],
        ["What I learned", "Recovery depends on the boring parts: independent health checks, a written runbook and practising the failure."]
      ]
    },
    pantalk: {
      name: "PanTalk",
      lede: "Messaging where neither your identity nor your messages have to be permanent.",
      made: "React, Node.js, Socket.IO, PostgreSQL and AWS.",
      source: "PanTalk",
      flow: ["You", "Temporary identity", "Socket.IO", "Message service", "PostgreSQL", "The other person"],
      body: [
        ["The problem", "Most chat apps keep your number, your name and your messages long after the conversation is over."],
        ["How it works", "You can chat under a temporary identity and connect with someone by scanning a QR code. Messages can be set to disappear. There are group chats and media sharing too.", "React runs the interface, Node.js and Socket.IO handle messages in real time, and PostgreSQL stores what needs storing."],
        ["The hard part", "Privacy settings are easy to add and hard to understand. The app has to make it obvious who can reach you and for how long."],
        ["What I learned", "Privacy comes down to how long data lives, what identity you hand over and whether people can see their choices."]
      ]
    },
    niyyah: {
      name: "Niyyah",
      lede: "Prayer times, Quran and zakat in one app, made for Malaysian Muslims who find most apps too fiddly.",
      made: "React, Next.js, Supabase and Tailwind CSS.",
      source: "niyyah",
      body: [
        ["Who it’s for", "I built this for Mama and Aboh, and for new Muslims who need somewhere to start. Religious tools are scattered over many apps, and older people struggle with small text and crowded screens."],
        ["What it does", "JAKIM prayer times for every zone in Malaysia, the Quran with audio, a zakat calculator, and a Muallaf Hub with step-by-step guides for new converts."],
        ["The hard part", "The same screen has to work for someone who grew up with a phone and someone who didn’t. Font size is adjustable and buttons are large."],
        ["What I learned", "Start with the person who’ll use it. The technical choices get easier after that."]
      ]
    },
    smartchef: {
      name: "SmartChef",
      lede: "Recipe suggestions with an estimate of what the dish will cost at Malaysian market prices.",
      made: "Lambda, API Gateway, DynamoDB and Next.js.",
      source: "smartchef-pro",
      flow: ["Next.js site", "API Gateway", "Lambda", "Prices and nutrition", "DynamoDB"],
      body: [
        ["The problem", "Recipe sites tell you what to buy but not what it costs."],
        ["How it works", "Ingredient prices come from PriceCatcher and other public data on data.gov.my. The app works out cost and nutrition by weight. Lambda and API Gateway handle requests, so no server sits idle."],
        ["The hard part", "The price APIs limit how often you can call them, so results are cached to stay under the limit without slowing people down."],
        ["What I learned", "Serverless saves you from managing machines. You still have to design the data and the interfaces carefully."]
      ]
    },
    aegis: {
      name: "Aegis",
      lede: "A security dashboard that shows AWS infrastructure and attack sources as something you can turn around and look at.",
      made: "React, Three.js, AWS Amplify, CloudFormation, Python and Boto3.",
      source: "aegis-cyber-dashboard",
      flow: ["AWS", "Python and Boto3", "Amplify", "Dashboard"],
      body: [
        ["What it does", "One view maps how AWS resources connect. The other puts attack sources on a globe. Python scripts can isolate an EC2 instance or block public access on an S3 bucket."],
        ["The hard part", "3D is fun to build and easy to overdo. The visuals had to help someone understand what was happening."],
        ["What I learned", "People need to read a security screen quickly. Looking impressive comes second."]
      ]
    },
    funtechpay: {
      name: "FunTechPay",
      lede: "A mock digital bank for trying out how login, transfers and split bills should work.",
      made: "React, FastAPI, DynamoDB, Terraform and JWT. No real money moves.",
      source: "FunTechPay",
      flow: ["React app", "JWT login", "FastAPI", "Six-digit code", "DynamoDB"],
      body: [
        ["What it does", "Shows balances and spending, warns you when a category goes over its limit, and splits a bill with a QR code for each person."],
        ["Security", "Sessions expire after 15 minutes, repeated failed logins lock the account for a while, and every transfer needs a six-digit code."],
        ["The hard part", "People need to know what state their money is in at every step, including when a transfer is waiting for confirmation."],
        ["What I learned", "Anything sensitive needs a clear state, proper validation and a deliberate moment to confirm."]
      ]
    }
  };

  const tools = {
    "Cloud and infrastructure": [["AWS", "FunCloud, SmartChef, DataSentinel, posture audit"], ["Terraform", "Omniverse, posture audit, FunTechPay"], ["AWS Lambda", "FunCloud, SmartChef, DataSentinel"], ["Route 53 and RDS", "Omniverse"], ["Docker", "FunTechPay, lab work"], ["Amazon EKS", "FunTechPay"], ["OpenStack", "Red Hat training, lab work"], ["Google Cloud", "Training"], ["Microsoft Azure", "Training"]],
    "Security": [["Prowler and CIS Benchmarks", "Posture audit"], ["IAM", "FunCloud, DataSentinel, posture audit"], ["Cowrie honeypot", "FunCloud"], ["Document redaction", "DataSentinel"], ["GuardDuty and Security Hub", "Practice"], ["Network defence", "Cisco training"], ["SIEM and SOAR", "Training, applied in FunCloud"]],
    "Programming": [["Python", "FunCloud, Omniverse, posture audit"], ["React", "PanTalk, Aegis, Niyyah, FunTechPay"], ["TypeScript", "PanTalk, Niyyah"], ["Next.js", "Niyyah, SmartChef"], ["FastAPI", "FunTechPay, DataSentinel"], ["Flask", "FunCloud"], ["SQL", "PanTalk"], ["PHP and MySQL", "Freelance work"], ["Supabase", "Niyyah"], ["C++ and Solidity", "Coursework and self-study"]],
    "Networks": [["LAN and WAN", "Port Klang Cruise Terminal"], ["PoE switching", "Port Klang Cruise Terminal"], ["CCTV systems", "Port Klang Cruise Terminal"], ["Firewalls and VPN", "Practice"], ["Routing and switching", "Cisco training"]],
    "Operations": [["Linux", "Project servers, lab work"], ["Windows", "UTeM, Port Klang Cruise Terminal"], ["Git and GitHub Actions", "All projects, posture audit"], ["Hosting and DNS", "Freelance work"], ["Projectors, sound and streaming", "UTeM"], ["IT asset audits", "Port Klang Cruise Terminal"]]
  };

  const labs = [
    ["AWS VPC", "Public and private subnets with controlled routing.", "I set up an internet gateway, a public subnet and a private subnet behind it, then defined routes, security groups and egress so every path in or out was deliberate.", "Calling a subnet private doesn’t make it private. Routes and security groups do."],
    ["IAM policies", "What gets allowed, and why.", "I compared requests that were allowed, implicitly denied and explicitly denied to see how AWS evaluates a policy.", "Least privilege takes several rounds. You rarely get it right the first time."],
    ["Terraform", "Changing infrastructure without surprises.", "I kept AWS resources in Terraform and reviewed the plan before every apply.", "State and review matter as much as getting the syntax right."],
    ["Security automation", "Turning a finding into an action.", "A Python script takes an event, picks one limited action and then checks whether it worked.", "The check has to be independent of the action, or you’re just trusting your own script."],
    ["OpenStack networking", "Following a packet through a private cloud.", "I traced an instance through its tenant network, router and floating IP, using the CLI to inspect ports, routes and addresses.", "Virtual networks feel like magic until you list their parts."],
    ["Docker", "The same app on any machine.", "I packaged an app with its dependencies, built the image, published its port and checked the running service.", "Small images start with being strict about dependencies."]
  ];

  /* ---------- Render ---------- */

  const el = (tag, text, className) => { const node = document.createElement(tag); if (text) node.textContent = text; if (className) node.className = className; return node; };

  const toolBox = $("#tools");
  Object.entries(tools).forEach(([group, items]) => {
    const row = el("div"), list = el("dl");
    items.forEach(([name, where]) => { const pair = el("div"); pair.append(el("dt", name), el("dd", where)); list.append(pair); });
    row.append(el("h2", group, "h-mid"), list);
    toolBox.append(row);
  });

  labs.forEach(([name, summary, did, learned]) => {
    const article = el("article"), details = el("details"), head = el("summary"), body = el("div");
    head.append(el("h3", name), el("p", summary), el("i"));
    body.append(el("p", did), el("p", learned));
    details.append(head, body); article.append(details); $("#labGrid").append(article);
  });

  /* ---------- Movement on scroll ---------- */

  const motion = !calm.matches && "IntersectionObserver" in window;
  root.classList.toggle("motion", motion);
  const arrivals = motion && new IntersectionObserver(entries => {
    entries.filter(entry => entry.isIntersecting || (entry.boundingClientRect.height && entry.boundingClientRect.bottom < 0)).forEach((entry, index) => {
      arrivals.unobserve(entry.target);
      entry.target.style.setProperty("--d", `${Math.min(index, 8) * .08}s`);
      entry.target.classList.add("in");
      const score = $(".score b", entry.target);
      if (score) countUp(score, 42, 87);
    });
  }, { rootMargin: "0px 0px -10% 0px" });
  function countUp(node, from, to, unit = "%", length = 1300) {
    const begin = performance.now() + 350;
    const tick = now => {
      const t = Math.min(1, Math.max(0, (now - begin) / length));
      node.textContent = `${Math.round(from + (to - from) * (unit ? 1 - (1 - t) ** 3 : t))}${unit}`;
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
  function animate(scope) {
    if (!motion) return;
    $$(".h-large,.feature h2,.contact h2", scope).forEach(heading => { const inner = el("span"); inner.append(...heading.childNodes); heading.append(inner); heading.classList.add("lift"); });
    $$(".path,.flow", scope).forEach(list => Array.from(list.children).forEach((item, index) => item.style.setProperty("--i", index)));
    $$(".say", scope).forEach(paragraph => {
      const words = paragraph.textContent.trim().split(/\s+/);
      paragraph.replaceChildren(...words.flatMap((word, index) => {
        const span = el("span", word);
        span.style.setProperty("--i", index);
        span.style.setProperty("--at", `${(20 + index / words.length * 36).toFixed(2)}%`);
        return [span, " "];
      }));
    });
    $$(".lift,.works li,.rows>li,.tools>div,.notes article,.path,.flow,.bars,.say", scope).forEach(node => arrivals.observe(node));
  }

  /* ---------- FunCloud diagram ---------- */

  const captions = ["Someone tries to log in over SSH.", "The honeypot lets them in and records everything.", "A rule matches what they typed.", "EventBridge starts the response.", "Their IP is blocked.", "I get a message on Telegram."];
  function createTrace() {
    const figure = $("#traceTemplate").content.firstElementChild.cloneNode(true);
    const steps = $$("g", figure), caption = $("figcaption span", figure), button = $("button", figure);
    let timer = 0;
    $$("path:not(.tip)", figure).forEach(path => { const wire = path.cloneNode(); wire.classList.add("wire"); wire.setAttribute("pathLength", "1"); path.after(wire); });
    const show = index => {
      steps.forEach((step, i) => { step.classList.toggle("on", i === index); step.classList.toggle("was", i < index); });
      caption.textContent = captions[index];
      button.textContent = "Stop";
      if (index < steps.length - 1) timer = setTimeout(show, 1500, index + 1);
      else timer = setTimeout(finish, 2200);
    };
    const finish = () => { clearTimeout(timer); timer = 0; steps.forEach(step => { if (step.classList.contains("on")) step.classList.replace("on", "was"); }); button.textContent = "Run it again"; };
    const start = () => { clearTimeout(timer); show(0); };
    button.addEventListener("click", () => { caption.setAttribute("aria-live", "polite"); timer ? finish() : start(); });
    // Plays once by itself when it scrolls into view, without interrupting a screen reader.
    if (motion) {
      caption.setAttribute("aria-live", "off");
      const seen = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { seen.disconnect(); if (!timer && !steps.some(step => step.classList.contains("was"))) start(); } }, { threshold: .55 });
      seen.observe(figure);
    }
    return figure;
  }
  $$("[data-trace-slot]").forEach(slot => slot.append(createTrace()));

  /* ---------- Project drawings ---------- */

  const stage = $("#stage"), sceneRows = $$("#showcase>li"), wide = matchMedia("(min-width: 901px)");
  const scenes = Object.fromEntries($$(".scene", $("#sceneTemplates").content).map(figure => [figure.dataset.scene, figure.cloneNode(true)]));

  // 55 findings: the first 12 are critical, 43 get fixed. Same numbers as the project page.
  const unfixed = new Set([15, 19, 24, 27, 31, 34, 38, 41, 45, 48, 51, 54]);
  const cells = $(".cells", scenes.cspm);
  for (let i = 0, n = 0; i < 55; i++) {
    const cell = document.createElementNS("http://www.w3.org/2000/svg", "rect");
    Object.entries({ x: 22 + i % 11 * 33, y: 34 + Math.floor(i / 11) * 33, width: 26, height: 26, rx: 4 }).forEach(([name, value]) => cell.setAttribute(name, value));
    if (i < 12) cell.classList.add("urgent");
    if (!unfixed.has(i)) { cell.classList.add("fixed"); cell.style.setProperty("--n", n++); }
    cells.append(cell);
  }

  function playScene(figure) {
    if (!motion) return;
    figure.classList.remove("play");
    figure.getBoundingClientRect();
    figure.classList.add("play");
    if (figure === scenes.cspm) countUp($(".count", figure), 0, 43, "", 2800);
  }
  function showScene(row) {
    if (!wide.matches || row.classList.contains("now")) return;
    sceneRows.forEach(other => { other.classList.toggle("now", other === row); scenes[other.dataset.project].classList.toggle("now", other === row); });
    playScene(scenes[row.dataset.project]);
  }
  function seatScenes() {
    sceneRows.forEach(row => { const figure = scenes[row.dataset.project]; row.classList.remove("now"); figure.classList.remove("now", "play"); wide.matches ? stage.append(figure) : row.prepend(figure); });
    if (wide.matches) { sceneRows[0].classList.add("now"); scenes[sceneRows[0].dataset.project].classList.add("now"); }
  }
  seatScenes();
  wide.addEventListener?.("change", seatScenes);
  if ("IntersectionObserver" in window) {
    // Wide screens: the row crossing the middle of the window picks the drawing.
    const middle = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting && wide.matches) { const figure = scenes[entry.target.dataset.project]; if (entry.target.classList.contains("now")) { if (!figure.classList.contains("play")) playScene(figure); } else showScene(entry.target); } }), { rootMargin: "-50% 0px -49% 0px" });
    sceneRows.forEach(row => { middle.observe(row); row.addEventListener("focusin", () => showScene(row)); });
    // Phones: each drawing plays when most of it is visible, and again on a later visit.
    const near = new IntersectionObserver(entries => entries.forEach(({ target, isIntersecting, intersectionRatio }) => {
      if (wide.matches) return;
      if (!isIntersecting) target.classList.remove("play");
      else if (intersectionRatio >= .6 && !target.classList.contains("play")) playScene(target);
    }), { threshold: [0, .6] });
    Object.values(scenes).forEach(figure => near.observe(figure));
  }

  /* ---------- Case studies ---------- */

  const order = Object.keys(projects);
  function renderCase(slug) {
    const data = projects[slug];
    if (!data) return;
    $("#caseTitle").textContent = data.name;
    $("#caseLede").textContent = data.lede;
    $("#caseMade").textContent = data.made;
    $("#caseSource").href = github + data.source;
    const site = $("#caseSite");
    site.hidden = !data.site;
    if (data.site) [site.href, site.textContent] = data.site;
    $("#caseStudy").dataset.project = slug;

    const figure = $("#caseFigure");
    figure.replaceChildren();
    figure.parentElement.hidden = !(slug === "threat-nexus" || data.flow || data.bars);
    if (slug === "threat-nexus") figure.append(createTrace());
    else if (data.bars) {
      const bars = el("div", "", "bars");
      data.bars.forEach(([value, label]) => { const row = el("div"); row.append(el("b", value), el("i")); row.setAttribute("role", "img"); row.setAttribute("aria-label", `${label}: ${value} compliant`); bars.append(row); });
      bars.append(el("p", "CIS compliance before and after the fixes."));
      figure.append(bars);
    } else if (data.flow) {
      const list = el("ol", "", "flow");
      data.flow.forEach(step => { const item = el("li"); item.append(el("span", step)); list.append(item); });
      figure.append(list);
    }

    $("#caseBody").replaceChildren(...data.body.map(([heading, ...paragraphs]) => {
      const row = el("section", "", "split"), text = el("div");
      paragraphs.forEach(paragraph => text.append(el("p", paragraph)));
      row.append(el("h2", heading, "h-mid"), text);
      return row;
    }));

    animate(figure);

    const next = order[(order.indexOf(slug) + 1) % order.length];
    $("#caseNext").href = `/projects/${next}/`;
    $("#caseNext").textContent = `Next: ${projects[next].name}`;
  }

  /* ---------- Routes ---------- */

  const person = "Muhammad Irfan Bin Rizal";
  const routes = {
    "/": ["landing", `${person} | Cloud Computing & Cloud Security`, "Portfolio of Muhammad Irfan bin Rizal, a Cloud Computing & Application student at Universiti Teknikal Malaysia Melaka focused on AWS, cloud security, infrastructure, DevOps and automation."],
    "/cloud": ["cloud", `Overview | ${person}`, "Projects and experience by Muhammad Irfan bin Rizal."],
    "/about": ["about", `About ${person} | Cloud Computing`, "About Muhammad Irfan bin Rizal, a Cloud Computing & Application student at UTeM."],
    "/experience": ["experience", `Experience | ${person}`, "Freelance IT development, university technical operations and enterprise infrastructure experience by Muhammad Irfan."],
    "/projects": ["projects", `Projects | ${person}`, "Cloud, security and application projects designed and built by Muhammad Irfan bin Rizal."],
    "/stack": ["stack", `Skills | ${person}`, "Cloud, security, networking, programming and operations technologies used by Muhammad Irfan."],
    "/security": ["security", `Cloud Security | ${person}`, "How Muhammad Irfan approaches identity, visibility, detection, posture and response."],
    "/journey": ["journey", `Education | ${person}`, "Education from network services to cloud computing."],
    "/certifications": ["certifications", `Certificates | ${person}`, "AWS, Oracle, Red Hat, Cisco and other technical credentials completed by Muhammad Irfan."],
    "/lab": ["lab", `Lab Notes | ${person}`, "AWS, security, networking, automation and server experiments."],
    "/contact": ["contact", `Contact ${person}`, "Contact Muhammad Irfan bin Rizal about cloud engineering, security, infrastructure and DevOps roles."]
  };
  order.forEach(slug => { routes[`/projects/${slug}`] = [`project-${slug}`, `${projects[slug].name} | ${person}`, projects[slug].lede]; });
  const navGroup = { security: "stack", lab: "stack", journey: "about" };
  const normalise = path => path.replace(/\/+$/, "") || "/";

  const header = $("#siteHeader"), nav = $("#siteNav"), menuToggle = $("#menuToggle");
  function toggleMenu(open) {
    nav.classList.toggle("open", open);
    header.classList.toggle("menu-open", open);
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.textContent = open ? "Close" : "Menu";
  }
  menuToggle.addEventListener("click", () => toggleMenu(!nav.classList.contains("open")));

  function applyRoute(path) {
    const clean = normalise(path), route = routes[clean] || routes["/"], page = route[0];
    if (page.startsWith("project-")) renderCase(page.slice(8));
    root.dataset.page = page;
    const group = page.startsWith("project-") ? "projects" : navGroup[page] || page;
    $$("[data-nav]").forEach(link => link.dataset.nav === group ? link.setAttribute("aria-current", "page") : link.removeAttribute("aria-current"));
    document.title = route[1];
    const url = `https://irfanrizal.my${clean === "/" ? "/" : `${clean}/`}`;
    [['meta[name="description"]', "content", route[2]], ['meta[property="og:title"]', "content", route[1]], ['meta[property="og:description"]', "content", route[2]], ['meta[property="og:url"]', "content", url], ['link[rel="canonical"]', "href", url]].forEach(([selector, name, value]) => $(selector)?.setAttribute(name, value));
    onScroll();
    dispatchEvent(new CustomEvent("portfolio:route", { detail: { path: clean, page, title: route[1] } }));
  }
  function routeTo(path, title) {
    const clean = normalise(path);
    if (!routes[clean]) { location.href = path; return; }
    const change = () => {
      history.pushState({}, "", clean === "/" ? "/" : `${clean}/`);
      applyRoute(clean);
      scrollTo(0, 0);
      $("#main").focus({ preventScroll: true });
    };
    if (!motion || !document.startViewTransition) { change(); return; }
    // A project's name travels from the list to the top of its own page.
    const target = title && $("#caseTitle");
    if (title) title.style.viewTransitionName = "project-title";
    const transition = document.startViewTransition(() => {
      if (title) { title.style.viewTransitionName = ""; target.style.viewTransitionName = "project-title"; }
      change();
    });
    transition.ready.catch(() => {});
    transition.finished.finally(() => { if (target) target.style.viewTransitionName = ""; });
  }
  document.addEventListener("click", event => {
    const link = event.target.closest("a[data-route]");
    if (!link || event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    toggleMenu(false);
    const slug = link.pathname.match(/^\/projects\/([^/]+)/)?.[1], row = link.closest("[data-project]");
    routeTo(link.pathname, slug && row?.dataset.project === slug && row.id !== "caseStudy" ? $("h2,h3", row) : null);
  });
  addEventListener("popstate", () => applyRoute(location.pathname));
  // <base href="/"> would send a plain "#main" link to the home page.
  $(".skip-link").addEventListener("click", event => { event.preventDefault(); $("#main").focus(); $("#main").scrollIntoView(); });

  /* ---------- Hero: scroll down into the cloud ---------- */

  // Where the browser can tie the dive to the scroll itself (site.css), it does so without this script.
  const dive = $("#dive"), native = window.CSS?.supports?.("animation-timeline: scroll()");
  function onScroll() {
    if (root.dataset.page !== "landing") return;
    const travel = Math.max(1, dive.offsetHeight - dive.firstElementChild.offsetHeight);
    const progress = calm.matches ? 0 : Math.min(1, Math.max(0, scrollY / travel));
    if (!native) dive.style.setProperty("--dive", progress.toFixed(4));
    if (!native) dive.style.setProperty("--white", Math.max(0, (progress - .3) / 2).toFixed(4));
    header.classList.toggle("solid", scrollY > (calm.matches ? innerHeight - 80 : travel * .62));
  }
  let queued = false;
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; onScroll(); }); } };
  addEventListener("scroll", queue, { passive: true });
  addEventListener("resize", queue);
  calm.addEventListener?.("change", queue);

  /* ---------- Search ---------- */

  const finder = $("#finder"), finderInput = $("#finderInput"), finderList = $("#finderList");
  const places = [["Projects", "", "/projects/"], ...order.map(slug => [projects[slug].name, "Project", `/projects/${slug}/`]), ["Experience", "", "/experience/"], ["Skills", "", "/stack/"], ["Cloud security", "Skills", "/security/"], ["Lab notes", "Skills", "/lab/"], ["Certificates", "", "/certifications/"], ["About", "", "/about/"], ["Education", "About", "/journey/"], ["Contact", "", "/contact/"], ["Résumé", "PDF", "asset/Muhammad_Irfan_Resume.pdf?v=resume-20261106"], ["GitHub", "Opens a new tab", "https://github.com/ieyrfan"], ["LinkedIn", "Opens a new tab", "https://www.linkedin.com/in/irfanrizal2004"]];
  let found = places, selected = 0;
  function renderFinder() {
    const term = finderInput.value.trim().toLowerCase();
    found = places.filter(place => `${place[0]} ${place[1]}`.toLowerCase().includes(term));
    selected = 0;
    finderList.replaceChildren(...found.map((place, index) => { const item = el("li"), button = el("button", "", index ? "" : "selected"); button.type = "button"; button.append(el("b", place[0]), el("span", place[1])); button.addEventListener("click", () => go(place)); item.append(button); return item; }));
    if (!found.length) finderList.append(el("p", "Nothing matches that. Try a project or tool name."));
  }
  function go(place) {
    if (!place) return;
    finder.close();
    if (place[2].startsWith("/")) routeTo(place[2]); else open(place[2], "_blank", "noopener");
  }
  function openFinder() { finderInput.value = ""; renderFinder(); finder.showModal(); finderInput.focus(); }
  $("#commandTrigger").addEventListener("click", openFinder);
  finderInput.addEventListener("input", renderFinder);
  finderInput.addEventListener("keydown", event => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!found.length) return;
      selected = (selected + (event.key === "ArrowDown" ? 1 : -1) + found.length) % found.length;
      $$("button", finderList).forEach((button, index) => { button.classList.toggle("selected", index === selected); if (index === selected) button.scrollIntoView({ block: "nearest" }); });
    } else if (event.key === "Enter") { event.preventDefault(); go(found[selected]); }
  });
  finder.addEventListener("click", event => { if (event.target === finder) finder.close(); });
  document.addEventListener("keydown", event => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") { event.preventDefault(); finder.open ? finder.close() : openFinder(); }
    if (event.key === "Escape" && nav.classList.contains("open")) { toggleMenu(false); menuToggle.focus(); }
  });

  $$(".score").forEach(score => { score.innerHTML = score.textContent.replace("87%", "<b>87%</b>"); });
  animate(document);
  $("#year").textContent = String(new Date().getFullYear());
  applyRoute(location.pathname);
})();
