import { test, expect } from "@playwright/test";

test("the navigation sheets dismiss and price choices work without opening a dropdown", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("./");
  const menu = page.getByRole("button", { name: "Apri menu" });
  await menu.click();
  await expect(page.locator(".way-body nav a")).toHaveCount(5);
  await page.keyboard.press("Escape");
  await expect(menu).toBeFocused();
  await menu.click();
  await page.mouse.click(4, 4);
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await menu.click();
  await page.getByRole("link", { name: "Prezzi", exact: true }).click();
  const options = page.locator(".pick-price input");
  await expect(options).toHaveCount(6);
  for (const option of await options.all())
    await expect(option).toBeInViewport({ ratio: 1 });
  await options.first().focus();
  await page.keyboard.press("ArrowRight");
  await expect(options.nth(1)).toBeChecked();
  await expect(page.locator(".ticket-total strong")).toHaveText("4.500 €");
});

test("service shortcuts lead to the matching payment plan and preserve it on closing the quote", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("./");
  await page.locator(".picker button").nth(1).click();
  await expect(page.locator(".service-poster").nth(1)).toBeInViewport({
    ratio: 0.8,
  });
  await page.locator(".service-from").nth(1).click();
  await expect(page.locator(".pick-price input:checked")).toHaveValue(
    "website",
  );
  await expect(page.locator(".ticket-total strong")).toHaveText("4.500 €");
  await page.locator(".ticket .go").click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator(".pick-price input:checked")).toHaveValue(
    "website",
  );
  await page.setViewportSize({ width: 1280, height: 800 });
  await expect(page.locator(".pick-price input").nth(1)).toBeChecked();
  await page.locator(".pick-price").nth(4).click();
  await expect(page.locator(".ticket-total strong")).toHaveText("10.000 €");
});

test("Pip jumps, opens its section guide and navigates to the estimate", async ({
  page,
}) => {
  await page.goto("./");
  await expect(page.locator("h1")).toHaveText("Un passo nel futuro.");
  await page.getByRole("button", { name: "Fai saltare Pip" }).click();
  await expect(page.locator(".pip-stage")).toHaveAttribute(
    "data-action",
    "jump",
  );
  await page.locator(".runway a").click();
  await expect(page).toHaveURL(/#lavori$/);
  await page.getByRole("button", { name: "Apri la guida di Pip" }).click();
  await page.getByRole("link", { name: "Confronta i prezzi" }).click();
  await expect(page).toHaveURL(/#prezzi$/);
  await expect(page.locator(".ticket")).toBeInViewport();
});
test("One Pip moves from the hero to the guide, with user-initiated synchronized audio", async ({
  page,
}) => {
  const audio: string[] = [];
  page.on("request", (r) => {
    if (r.url().includes("/pip/") && r.url().endsWith(".mp3"))
      audio.push(r.url());
  });
  await page.goto("./");
  const pip = page.locator(".pip-dock");
  const stage = page.locator(".pip-stage");
  const canvas = pip.locator("canvas");
  await expect(canvas).toHaveAttribute("data-ready", "true", {
    timeout: 15000,
  });
  const initial = await canvas.elementHandle();
  await expect(
    page.locator('img[src*="/passo/work-"],img[src*="/passo/launch-"],.buddy'),
  ).toHaveCount(0);
  expect(audio).toEqual([]);
  await page.getByRole("button", { name: "Parla", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("Sono Pip");
  await expect
    .poll(() => audio.some((url) => url.endsWith("/inizio.mp3")))
    .toBe(true);
  await page.getByRole("button", { name: "Balla", exact: true }).click();
  await expect(stage).toHaveAttribute("data-action", "dance");
  await expect
    .poll(() => audio.some((url) => url.endsWith("/groove.mp3")))
    .toBe(true);
  await page.getByRole("button", { name: "Disattiva audio" }).click();
  await page.getByRole("button", { name: "Ferma la musica" }).click();
  await expect(stage).toHaveAttribute("data-action", "idle");
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const id of [
    "lavori",
    "servizi",
    "approccio",
    "prezzi",
    "faq",
    "preventivo",
  ]) {
    await page
      .locator("#" + id)
      .evaluate((el) => el.scrollIntoView({ behavior: "instant" }));
    await expect(stage).toHaveAttribute("data-section", id);
    await expect(stage).toHaveAttribute("data-docked", "");
    await expect(pip).toBeInViewport({ ratio: 0.88 });
    expect(await canvas.evaluate((el, node) => el === node, initial)).toBe(
      true,
    );
    await expect(page.locator(".pip-pad")).toBeVisible();
  }
  await page.locator("#start-description").focus();
  await expect(pip).toBeVisible();
  await page
    .locator("#faq")
    .evaluate((el) => el.scrollIntoView({ behavior: "instant" }));
  await expect(stage).toHaveAttribute("data-section", "faq");
  await page.getByRole("button", { name: "Parla", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("Hai un dubbio?");
  await expect
    .poll(() => audio.some((url) => url.endsWith("/faq.mp3")))
    .toBe(true);
  await pip.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("dialog")).toHaveAccessibleName("Ancora dubbi?");
  await expect(stage).toHaveAttribute("data-action", "idle");
  await page.keyboard.press("Escape");
  await expect(pip).toBeFocused();
});
test("Pip stays clear of speech captions as the controls dock", async ({
  page,
}) => {
  await page.goto("./");
  await expect(page.locator(".pip-dock canvas")).toHaveAttribute(
    "data-ready",
    "true",
    { timeout: 15000 },
  );
  await page.getByRole("button", { name: "Parla", exact: true }).click();
  for (const top of [0, 210, 280, 320, 350, 380, 480]) {
    const clear = await page.evaluate(async (y) => {
      scrollTo({ top: y, behavior: "instant" });
      await new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(resolve)),
      );
      const bounds = (selector: string) =>
        document.querySelector(selector)!.getBoundingClientRect();
      const caption = bounds(".pip-words"),
        pip = bounds(".pip-dock"),
        pad = bounds(".pip-pad");
      return (
        caption.height > 0 &&
        caption.bottom <= innerHeight &&
        (caption.top >= Math.max(pip.bottom - pip.height * 0.08, pad.bottom) ||
          caption.bottom <= pip.top)
      );
    }, top);
    expect(clear, "caption clear at " + top).toBe(true);
  }
});
test("Pip and the first action fit phones and tablets for every intent", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const [width, height] of [
    [320, 650],
    [375, 812],
    [390, 844],
    [430, 932],
    [768, 1024],
    [800, 900],
  ]) {
    await page.setViewportSize({ width, height });
    await page.goto("./");
    await page.evaluate(() => document.fonts.ready);
    for (const id of [
      "site",
      "ecommerce",
      "booking",
      "iot",
      "ai-app",
      "other",
    ]) {
      await page.locator('.lift input[value="' + id + '"]').check();
      await page.evaluate(() => scrollTo(0, 0));
      const [art, cta, headline] = await Promise.all(
        [".jumper", ".runway", "h1"].map((s) => page.locator(s).boundingBox()),
      );
      expect(art!.width).toBeGreaterThan(200);
      expect(art!.x + art!.width).toBeLessThanOrEqual(width);
      if (width < 800)
        expect(art!.y).toBeGreaterThan(headline!.y + headline!.height);
      expect(cta!.y + cta!.height, width + " " + id).toBeLessThanOrEqual(
        height,
      );
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBe(width);
    }
  }
});
test("service visuals stay descriptive and the footer links back to the hero", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("./?intent=ai-app");
  await expect(page.locator(".pip-dock img")).toHaveAttribute(
    "src",
    /\/pip\/first-\d+\.webp$/,
  );
  await expect(
    page.locator(".hero-art-caption, .hero-mobile-caption, .hero-art-orbit"),
  ).toHaveCount(0);
  const selector = await page
    .locator(".intent-hero .intent-option")
    .first()
    .evaluate((el) => {
      const icon = el.querySelector(".intent-glyph")!;
      return {
        fontSize: parseFloat(getComputedStyle(el).fontSize),
        iconWidth: icon.getBoundingClientRect().width,
      };
    });
  expect(selector.fontSize).toBeGreaterThanOrEqual(13);
  expect(selector.iconWidth).toBeGreaterThanOrEqual(19);
  for (const [index, image] of [
    "landing",
    "website",
    "commerce",
    "software",
    "ai-app",
    "iot",
    "other",
  ].entries()) {
    await expect(
      page.locator(".service-poster .service-art img").nth(index),
    ).toHaveAttribute("src", new RegExp(`${image}\\.webp$`));
  }
  await expect(page.locator(".footer-brand")).toHaveAttribute(
    "href",
    "#inizio",
  );
});

test("Pip has a working poster and controls without WebGL 2", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = new Proxy(get, {
      apply(target, canvas, args) {
        return args[0] === "webgl2"
          ? null
          : Reflect.apply(target, canvas, args);
      },
    });
  });
  await page.goto("./");
  await expect(page.locator(".pip-stage")).toHaveAttribute(
    "data-fallback",
    "true",
  );
  const poster = page.locator(".pip-dock img");
  await expect(poster).toBeVisible();
  await expect
    .poll(() => poster.evaluate((el: HTMLImageElement) => el.naturalWidth))
    .toBeGreaterThan(0);
  await page.getByRole("button", { name: "Balla", exact: true }).click();
  await expect(poster).toHaveCSS("animation-name", "hop");
  await page.getByRole("button", { name: "Parla", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("Sono Pip");
});
test("project starter validates and carries service and brief into the contact step", async ({
  page,
}) => {
  await page.goto("./");
  const form = page.locator("#form");
  await form.getByRole("button", { name: "Continua" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await form.getByLabel("Web app AI", { exact: true }).check();
  await form
    .getByLabel("Cosa vorresti ottenere?")
    .fill("Un assistente per cercare informazioni nei documenti aziendali.");
  await form.getByRole("button", { name: "Continua" }).click();
  await expect(
    page.getByRole("heading", { name: "Dove possiamo ricontattarti?" }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Torna allo step precedente" })
    .click();
  await expect(page.getByLabel("Descrivi il progetto")).toHaveValue(
    "Un assistente per cercare informazioni nei documenti aziendali.",
  );
  await page.keyboard.press("Escape");
  await expect(form.getByRole("button", { name: "Continua" })).toBeFocused();
});

test("seven services, six stated prices and payment terms agree; rails support keyboard navigation", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("./");
  await expect(page.locator(".service-poster")).toHaveCount(7);
  await expect(page.locator(".pick-price")).toHaveCount(6);
  const prices = ["1.200", "4.500", "8.500", "7.500", "10.000", "10.000"];
  for (const [i, price] of prices.entries()) {
    await expect(page.locator(".service-from").nth(i)).toContainText(price);
    await page.locator(".pick-price").nth(i).click();
    await expect(page.locator(".ticket-total strong")).toContainText(price);
    const amounts = await page
      .locator(".payment-stages li strong")
      .allTextContents();
    expect(amounts.map((v) => Number(v.replace(/\D/g, "")))).toEqual(
      [0.3, 0.2, 0.5].map((r) => Number(price.replace(".", "")) * r),
    );
  }
  await expect(page.locator(".service-poster").last()).toContainText(
    "Tanto altro",
  );
  await expect(page.locator(".service-poster").last()).toContainText(
    "Su misura",
  );
  const rail = page.getByRole("region", { name: "Servizi", exact: true });
  await rail.focus();
  await page.keyboard.press("ArrowRight");
  await expect(
    page.locator(".service-collection .rail-progress"),
  ).toContainText("02");
  await page
    .getByRole("button", { name: "Successivo: Servizi", exact: true })
    .click();
  await expect(
    page.locator(".service-collection .rail-progress"),
  ).toContainText("03");
  await expect(page.locator(".payment-stages li").nth(0)).toContainText(
    "30%Per iniziare",
  );
  await expect(page.locator(".payment-stages li").nth(1)).toContainText(
    "20%Alla prima revisione",
  );
  await expect(page.locator(".payment-stages li").nth(2)).toContainText(
    "50%All’approvazione finale",
  );
});

test("gallery stays clean, counters finish, and no image is broken across the page", async ({
  page,
}) => {
  await page.goto("./");
  await page.locator(".project-gallery").first().scrollIntoViewIfNeeded();
  await expect(page.locator(".project-gallery .rail-controls")).toHaveCount(0);
  await expect(page.locator(".carousel-controls")).toHaveCount(0);
  await expect(
    page.locator(".project-gallery").first().locator(".project-slide"),
  ).toHaveCount(4);
  await expect(page.locator(".project-watermark")).toHaveCount(2);
  await expect(page.locator(".case-study")).toHaveCount(0);
  await expect(page.locator("#lavori .eyebrow").first()).toHaveText(
    "I nostri progetti",
  );
  await expect(page.locator(".project-copy h3").first()).toContainText(
    "florame.ai",
  );
  for (const [i, value] of [30, 20, 50].entries()) {
    const counter = page.locator(".counter").nth(i);
    await counter.scrollIntoViewIfNeeded();
    await expect(counter.locator('[aria-hidden="true"]')).toHaveText(
      `${value}%`,
    );
  }
  const broken = await page.locator("img").evaluateAll(async (elements) => {
    const images = elements as HTMLImageElement[];
    await Promise.all(
      images.map(async (image) => {
        image.loading = "eager";
        await image.decode().catch(() => {});
      }),
    );
    return images
      .filter((image) => !image.complete || !image.naturalWidth)
      .map((image) => image.src);
  });
  expect(broken).toEqual([]);
});

test("legacy redesign links select Sito and AI intents carry through the funnel", async ({
  page,
}) => {
  await page.goto("./?intent=redesign");
  await expect(page.locator('.hero input[value="site"]')).toBeChecked();
  await expect(page.locator('.hero input[value="redesign"]')).toHaveCount(0);
  for (const intent of ["ai-app", "iot"]) {
    await page.goto(`./?intent=${intent}`);
    await expect(page.locator(`.hero input[value="${intent}"]`)).toBeChecked();
    await page
      .getByRole("button", { name: "Preventivo", exact: true })
      .first()
      .click();
    await expect(
      page.getByRole("heading", { name: "Cosa vorresti ottenere?" }),
    ).toBeVisible();
    await page.keyboard.press("Escape");
  }
});

test("portfolio supports mouse dragging without opening project links", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("./");
  const rail = page.getByRole("region", {
    name: "Galleria florame.ai",
    exact: true,
  });
  await rail.scrollIntoViewIfNeeded();
  const bounds = (await rail.boundingBox())!;
  const popups: unknown[] = [];
  page.on("popup", (popup) => popups.push(popup));
  await page.mouse.move(bounds.x + bounds.width * 0.75, bounds.y + 90);
  await page.mouse.down();
  await page.mouse.move(bounds.x + 25, bounds.y + 90, { steps: 12 });
  await page.mouse.up();
  await expect
    .poll(() => rail.evaluate((el) => el.scrollLeft))
    .toBeGreaterThan(100);
  expect(popups).toHaveLength(0);
  await expect(page.locator("#work-heading")).toHaveText(
    /Dal vivo è\s*ancora meglio\./,
    { useInnerText: false },
  );
});

test("portfolio stops after manual scrolling and resumes after ten seconds", async ({
  page,
}) => {
  test.setTimeout(35_000);
  await page.goto("./");
  const rail = page.getByRole("region", { name: "Galleria florame.ai" });
  await rail.scrollIntoViewIfNeeded();
  await expect
    .poll(() => rail.evaluate((el) => el.scrollLeft), { timeout: 7000 })
    .toBeGreaterThan(100);
  await rail.focus();
  await page.keyboard.press("ArrowRight");
  await expect
    .poll(() => rail.evaluate((el) => el.scrollLeft))
    .toBeGreaterThan(400);
  await page.waitForTimeout(3800);
  const stopped = await rail.evaluate((el) => el.scrollLeft);
  await page.waitForTimeout(1200);
  expect(
    Math.abs((await rail.evaluate((el) => el.scrollLeft)) - stopped),
  ).toBeLessThan(3);
  await expect
    .poll(() => rail.evaluate((el) => el.scrollLeft), { timeout: 8500 })
    .toBeGreaterThan(stopped + 100);
});
