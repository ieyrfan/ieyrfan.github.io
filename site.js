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
      lede: "A security centre on AWS that watches websites for attacks, and repairs them when they’re defaced or knocked offline.",
      made: "Final year project. EC2, Flask, Docker, nginx, Lambda, CloudWatch, S3, SNS and Route 53.",
      site: ["https://funcloudsoc.my", "Live SOC (sign-in only)"],
      body: [
        ["The problem", "A small business rarely has someone watching its website at three in the morning. If the page is changed overnight, nobody knows until the next day. I wanted the damage to be noticed and repaired before that."],
        ["How it works", "Sensors in my demo sites check each request and report anything suspicious. Detection looks at known attack patterns, request rates, signals that belong together and behaviour that’s out of the ordinary. The SOC then opens one case with the evidence, a severity and the matching MITRE ATT&CK technique.", "After a confirmed exploit it can block the source address and that kind of payload at the site. If the site was defaced or taken down, it’s restored automatically, and an operator is told by email or Telegram."],
        ["The hard part", "Deciding what shouldn’t be automatic. Only damage with a safe way back is repaired, and the SOC waits 15 seconds first so an operator can cancel. SQL injection, XSS and the rest go to an analyst. No recovery is closed until a person has checked it."],
        ["Result", "I ran 16 drills, eight defacements and eight outages. The site came back every time, in about 16 seconds, and most of that is the deliberate wait. On public attack payloads the rules had never seen, it caught about 71%. It raised no false alarms on 18,000 normal requests from the CSIC 2010 dataset.", "It won’t stop a large DDoS, and blocking a payload doesn’t fix the weak code behind it."],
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
    "Cloud and infrastructure": [["AWS", "FunCloud, SmartChef, DataSentinel, posture audit"], ["Terraform", "Omniverse, posture audit, FunTechPay"], ["AWS Lambda", "FunCloud, SmartChef, DataSentinel"], ["Route 53 and RDS", "Omniverse, FunCloud"], ["Docker", "FunCloud, FunTechPay, lab work"], ["Amazon EKS", "FunTechPay"], ["OpenStack", "Red Hat training, lab work"], ["Google Cloud", "Training"], ["Microsoft Azure", "Training"]],
    "Security": [["Prowler and CIS Benchmarks", "Posture audit"], ["IAM", "FunCloud, DataSentinel, posture audit"], ["Attack detection rules", "FunCloud"], ["Document redaction", "DataSentinel"], ["GuardDuty and Security Hub", "Practice"], ["Network defence", "Cisco training"], ["SIEM and SOAR", "Training, applied in FunCloud"]],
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

  const toolBox = $("#tools"), skills = [], order = Object.keys(projects);
  let pointed = null;
  const islandNames = { FunCloud: "threat-nexus", DataSentinel: "data-governance", "posture audit": "cspm", Omniverse: "omniverse", PanTalk: "pantalk", Niyyah: "niyyah", SmartChef: "smartchef", Aegis: "aegis", FunTechPay: "funtechpay" };
  const usedIn = where => /all projects/i.test(where) ? order : Object.entries(islandNames).filter(([name]) => where.toLowerCase().includes(name.toLowerCase())).map(([, slug]) => slug);
  Object.entries(tools).forEach(([group, items]) => {
    const row = el("div"), list = el("dl");
    items.forEach(([name, where]) => {
      const pair = el("div", "", "tool"), skill = { pair, name, slugs: usedIn(where) };
      pair.append(el("dt", name), el("dd", where));
      list.append(pair);
      skills.push(skill);
      const pick = () => { pointed = skill; showSkill(); };
      pair.addEventListener("pointerenter", event => { if (event.pointerType === "mouse") pick(); });
      pair.addEventListener("pointerleave", event => { if (event.pointerType === "mouse") { pointed = null; showSkill(); } });
      pair.addEventListener("click", pick);
    });
    row.append(el("h2", group, "h-mid"), list);
    toolBox.append(row);
  });

  // The islands beside the list (world.js) follow one skill: the one pointed at, or the one level with the middle of the page.
  const atlas = $("#atlas");
  $("#atlasNames").append(...$$(".chart .chart-names a").map(link => link.cloneNode(true)));
  let reading = null;
  root.skillAt = () => (pointed || reading)?.slugs;
  function showSkill() {
    const now = pointed || reading, n = now?.slugs.length;
    skills.forEach(skill => skill.pair.classList.toggle("on", skill === now));
    $("#atlasSay").textContent = !now ? "" : n === order.length ? `${now.name}: all nine projects` : n ? `${now.name}: ${n} project${n > 1 ? "s" : ""}` : `${now.name}: no project here`;
  }
  function readSkill() {
    if (root.dataset.page !== "stack") return;
    const box = atlas.getBoundingClientRect(), stacked = box.width > innerWidth * .9, line = stacked ? box.bottom + 62 : innerHeight * .46, list = toolBox.getBoundingClientRect();
    let next = null, closest = Infinity;
    if (list.top < line && list.bottom > line - 40) skills.forEach(skill => {
      const at = skill.pair.getBoundingClientRect(), gap = Math.abs((at.top + at.bottom) / 2 - line);
      if (gap < closest) { closest = gap; next = skill; }
    });
    if (next === reading) return;
    reading = next;
    if (stacked) pointed = null;
    showSkill();
  }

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
    $$(".h-large,.contact h2", scope).forEach(heading => { const inner = el("span"); inner.append(...heading.childNodes); heading.append(inner); heading.classList.add("lift"); inner.addEventListener("transitionend", () => heading.classList.add("still"), { once: true }); });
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
    $$(".lift,.works li,.rows>li,.notes article,.path,.flow,.bars,.say", scope).forEach(node => arrivals.observe(node));
  }

  /* ---------- FunCloud diagram ---------- */

  const captions = ["Someone sends the site a bad request.", "The sensor inside the site spots it.", "The SOC opens a case and keeps the evidence.", "It can block where the attack came from.", "If the site was broken, it’s put back after 15 seconds.", "An operator is told, and checks before the case is closed."];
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

  // Flat versions, used only where the 3D ones (world.js) can't run.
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
  addEventListener("portfolio:flat", () => $$(".stop").forEach(stop => {
    const figure = scenes[stop.dataset.project] || createTrace();
    stop.append(figure);
    if (!scenes[stop.dataset.project] || !motion) return;
    new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { if (!figure.classList.contains("play")) playScene(figure); } }, { threshold: .6 }).observe(figure);
  }), { once: true });

  /* ---------- Case studies ---------- */

  function renderCase(slug) {
    const data = projects[slug];
    if (!data) return;
    $("#caseTitle").textContent = data.name;
    $("#caseLede").textContent = data.lede;
    $("#caseMade").textContent = data.made;
    $("#caseSource").hidden = !data.source;
    if (data.source) $("#caseSource").href = github + data.source;
    const site = $("#caseSite");
    site.hidden = !data.site; site.className = data.source ? "plain" : "btn";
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
    paintBar();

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
  function routeTo(path, title, landing) {
    const clean = normalise(path);
    if (!routes[clean]) { location.href = path; return; }
    const change = () => {
      history.pushState({}, "", clean === "/" ? "/" : `${clean}/`);
      applyRoute(clean);
      scrollTo(0, 0);
      $("#main").focus({ preventScroll: true });
    };
    root.classList.toggle("landing", !!landing);
    if (landing || !motion || !document.startViewTransition) { change(); return; }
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
    const go = () => routeTo(link.pathname, slug && row?.dataset.project === slug && row.id !== "caseStudy" ? $("h2,h3", row) : null);
    link.dataset.island && motion && root.flyTo ? root.flyTo(link.dataset.island).then(() => routeTo(link.pathname, null, true)) : go();
  });
  addEventListener("popstate", () => applyRoute(location.pathname));
  // <base href="/"> would send a plain "#main" link to the home page.
  $(".skip-link").addEventListener("click", event => { event.preventDefault(); $("#main").focus(); $("#main").scrollIntoView(); });

  /* ---------- The flight past the projects ---------- */

  // Each stop gets the same stretch of scrolling. world.js reads the position too, so words and camera agree.
  const voyage = $("#voyage"), stage = $("#worldStage"), stops = $$(".stop"), stopLinks = $$(".stops-nav button");
  const LEAD = .3, LEG = 1.25; // screens of scrolling: first through the cloud, then per project
  voyage.style.setProperty("--screens", LEAD + LEG * stops.length + 1.12);
  root.voyageAt = () => {
    const screen = stage.offsetHeight || 1, y = -voyage.getBoundingClientRect().top / screen, s = (y - LEAD) / LEG;
    return { s, open: Math.min(1, Math.max(0, (y + .8) / 1.05)) * Math.min(1, .45 + Math.max(0, (stops.length + .35 - s) / .5)) };
  };
  const stopTop = index => voyage.getBoundingClientRect().top + scrollY + (LEAD + LEG * (index + .5)) * stage.offsetHeight;
  let stopNow = -2;
  function showStop() {
    if (!voyage.offsetHeight || root.classList.contains("flat")) return;
    const { s } = root.voyageAt(), index = Math.floor(s), at = s - index, now = index >= 0 && index < stops.length && at > .13 && at < .87 ? index : -1;
    if (now === stopNow) return;
    stopNow = now;
    stops.forEach((stop, i) => { stop.classList.toggle("on", i === now); stop.classList.toggle("gone", i < (now < 0 ? s - .5 : now)); });
    stopLinks.forEach((link, i) => i === now ? link.setAttribute("aria-current", "true") : link.removeAttribute("aria-current"));
    stage.classList.toggle("stopped", now >= 0);
    stage.classList.toggle("under", s > .1 && s < stops.length - .1);
  }
  stopLinks.forEach((link, i) => link.addEventListener("click", () => scrollTo({ top: stopTop(i), behavior: motion ? "smooth" : "auto" })));
  // Tabbing to a link that belongs to another stop flies there.
  stops.forEach((stop, i) => stop.addEventListener("focusin", () => { if (!stop.classList.contains("on")) scrollTo({ top: stopTop(i) }); }));

  /* ---------- The bar at the top takes the colour of what is under it ---------- */

  // On iPhone the strip behind the clock uses the page background, so it follows too.
  const toned = $$(".page-top,.stage,.chart,.case-top"), themeMeta = $('meta[name="theme-color"]'), bar = $(".site-header");
  let painted = 0;
  function paintBar() {
    painted = 0;
    showStop();
    readSkill();
    const line = bar.offsetHeight + 2;
    const now = toned.find(box => { const at = box.getBoundingClientRect(); return at.height && at.top <= line && at.bottom > line; });
    const flying = now === stage && !root.classList.contains("flat"), box = flying && voyage.getBoundingClientRect(), cloud = flying && (box.top > stage.offsetHeight * -.2 || box.bottom < stage.offsetHeight * .4);
    const sea = getComputedStyle(root).getPropertyValue("--sea").trim(), wet = now && !cloud;
    // At the very top the sea runs on behind the menu.
    root.style.setProperty("--bar", flying || wet && scrollY < 4 ? "transparent" : wet ? sea : "#ffffff");
    root.style.setProperty("--bar-ink", wet ? "#ffffff" : "#0b1a2e");
    if (!document.body.style.backgroundColor) themeMeta.setAttribute("content", wet ? sea : "#ffffff");
  }
  const repaint = () => { painted ||= requestAnimationFrame(paintBar); };
  ["scroll", "resize", "portfolio:route", "portfolio:sky"].forEach(name => addEventListener(name, repaint, { passive: true }));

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
  repaint();

  // Text first, 3D after.
  const world = () => import("/world.js?v=4").catch(() => { root.classList.add("flat"); dispatchEvent(new Event("portfolio:flat")); });
  document.readyState === "complete" ? world() : addEventListener("load", world, { once: true });
})();
