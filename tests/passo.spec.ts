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
  await expect(page.locator(".boing img")).toBeVisible();
  await page.locator(".runway a").click();
  await expect(page).toHaveURL(/#lavori$/);
  await page.locator(".pip-dock").click();
  await page.getByRole("link", { name: "Confronta i prezzi" }).click();
  await expect(page).toHaveURL(/#prezzi$/);
  await expect(page.locator(".ticket")).toBeInViewport();
});
test("Pip waves, changes pose, clears FAQ controls and respects reduced motion", async ({
  page,
}) => {
  await page.goto("./");
  const pip = page.getByRole("button", { name: "Apri la guida di Pip" });
  const go = (id: string) =>
    page
      .locator(id)
      .evaluate((el) => el.scrollIntoView({ behavior: "instant" }));
  await expect(page.locator(".pip-dock")).toBeHidden();
  await go("#lavori");
  await expect(pip).toBeVisible();
  await expect(pip.locator(".buddy")).toHaveAttribute("data-pose", "stride");
  await expect(pip.locator(".near .buddy-wrist")).toHaveCSS(
    "animation-name",
    "buddy-wave",
  );
  await expect(pip.locator(".buddy-gaze")).toHaveCSS(
    "animation-name",
    "buddy-blink",
  );
  await go("#servizi");
  await expect(pip.locator(".buddy")).toHaveAttribute("data-pose", "point");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await go("#faq");
  await expect(pip.locator(".buddy")).toHaveAttribute("data-pose", "think");
  await expect(pip.locator(".near .buddy-wrist")).toHaveCSS(
    "animation-name",
    "none",
  );
  await expect
    .poll(async () => {
      const box = await pip.boundingBox();
      const faq = await page.locator(".faq-list").boundingBox();
      return !!box && !!faq && box.y + box.height <= faq.y;
    })
    .toBe(true);
  await pip.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("dialog")).toHaveAccessibleName("Ancora dubbi?");
  await page.keyboard.press("Escape");
  await expect(pip).toBeFocused();
  await go("#preventivo");
  await page.locator("#start-description").focus();
  await expect(page.locator(".pip-dock")).toBeHidden();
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
        [".jumper img", ".runway", "h1"].map((s) =>
          page.locator(s).boundingBox(),
        ),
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
  await expect(
    page.locator('.hero[data-intent="ai-app"] .jumper img'),
  ).toHaveAttribute("src", /pip-\d+\.webp$/);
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
