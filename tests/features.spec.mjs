// ATOKIAI funkciniai testai – po vieną describe kiekvienai DESIGN.md „Business functionality“ funkcijai.
// Demo užimtumas (src/data.mjs): 2027-06-11→13 užimti Rūkas ir Krantas; Šilas, Liepa, Toluma laisvi.
import { test, expect } from '@playwright/test';

const D = { in: '2027-06-11', out: '2027-06-13' };
const eur = n => new RegExp(`${n}\\s?€`);
const q = (o = {}) => '?' + new URLSearchParams({ ...D, ...o }).toString();

async function search(page, { inD = D.in, outD = D.out, ad = '2', pet = false } = {}) {
  const f = page.getByTestId('search');
  await f.getByLabel('Atvykimas').fill(inD);
  await f.getByLabel('Išvykimas').fill(outD);
  await f.getByLabel('Suaugę').selectOption(ad);
  if (pet) await f.getByLabel('Su šunimi').check();
  await f.getByTestId('search-submit').click();
}

test.describe('navigation @navigation', () => {
  test('menu opens on mobile and links work', async ({ page }, info) => {
    await page.goto('./');
    const nav = page.getByTestId('nav-menu');
    if (info.project.name === 'mobile') {
      await expect(nav).toBeHidden();
      await page.getByTestId('nav-toggle').click();
      await expect(page.getByTestId('nav-toggle')).toHaveAttribute('aria-expanded', 'true');
    }
    await expect(nav).toBeVisible();
    await nav.getByRole('link', { name: 'Prieš atvykstant' }).click();
    await expect(page).toHaveURL(/pries-atvykstant/);
    await expect(page.locator('h1')).toHaveText('Prieš atvykstant');
  });
});

test.describe('search @search', () => {
  test('check-out before check-in shows an error', async ({ page }) => {
    await page.goto('./');
    await search(page, { inD: '2027-06-13', outD: '2027-06-11' });
    await expect(page.getByTestId('search-error').first()).toContainText('vėlesnė');
  });
  test('one Friday night is rejected (min 2 nights)', async ({ page }) => {
    await page.goto('./');
    await search(page, { inD: '2027-03-05', outD: '2027-03-06' });
    await expect(page.getByTestId('search-error').first()).toContainText('mažiausiai 2 naktys');
  });
  test('valid search writes dates to the URL and keeps them in links', async ({ page }) => {
    await page.goto('./');
    await search(page);
    await expect(page).toHaveURL(/in=2027-06-11.*out=2027-06-13/);
    await expect(page.getByTestId('lang-switch')).toHaveAttribute('href', /in=2027-06-11/);
  });
});

test.describe('site plan @map', () => {
  test('without dates all cabins are shown with a from-price', async ({ page }) => {
    await page.goto('./');
    await expect(page.getByTestId('plan-result')).toContainText('visi 5');
    await page.getByTestId('pin-rukas').click();
    const card = page.getByTestId('cabin-card');
    await expect(card).toBeVisible();
    await expect(card).toContainText('nuo 89 €');
  });
  test('dates light up free cabins and mark booked ones', async ({ page }) => {
    await page.goto('./');
    await search(page);
    await expect(page.getByTestId('plan-result')).toContainText('Laisvi 3 iš 5');
    await expect(page.getByTestId('pin-rukas')).toHaveClass(/is-booked/);
    await expect(page.getByTestId('pin-krantas')).toHaveClass(/is-booked/);
    await expect(page.getByTestId('pin-silas')).toHaveClass(/is-free/);
    await expect(page.locator('#plan-silas')).toHaveClass(/is-free/);
  });
  test('5 guests: only Toluma fits', async ({ page }) => {
    await page.goto('./');
    await search(page, { ad: '5' });
    await expect(page.getByTestId('plan-result')).toContainText('Laisvi 1 iš 5');
    await expect(page.getByTestId('pin-liepa')).toHaveClass(/is-unfit/);
    await expect(page.getByTestId('pin-toluma')).toHaveClass(/is-free/);
  });
  test('card shows the full price and opens/closes by keyboard', async ({ page }) => {
    await page.goto('./' + q());
    const pin = page.getByTestId('pin-silas');
    await pin.focus();
    await page.keyboard.press('Enter');
    const card = page.getByTestId('cabin-card');
    await expect(card).toBeVisible();
    await expect(card.getByTestId('total')).toHaveText(eur(328));
    await expect(card.getByRole('link', { name: 'Siųsti užklausą' })).toHaveAttribute('href', /cabin=silas.*|.*cabin=silas/);
    await page.keyboard.press('Escape');
    await expect(card).toBeHidden();
    await expect(pin).toBeFocused();
  });
});

test.describe('price calculator @price', () => {
  test('nights, weekend+summer surcharges, cleaning and extras add up', async ({ page }) => {
    await page.goto('nameliai/silas' + q());
    const box = page.getByTestId('pricebox');
    await expect(box.getByTestId('total')).toHaveText(eur(328)); // 2 × (109 + 20 + 20) + 30
    await box.getByLabel(/Pirtis/).check();
    await expect(box.getByTestId('total')).toHaveText(eur(388));
    await box.getByLabel('Su šunimi').check();
    await expect(box.getByTestId('total')).toHaveText(eur(418));
  });
  test('weekday off-season night has no surcharge', async ({ page }) => {
    await page.goto('nameliai/rukas' + q({ in: '2027-03-02', out: '2027-03-03' }));
    await expect(page.getByTestId('pricebox').getByTestId('total')).toHaveText(eur(119)); // 89 + 30
  });
  test('booked dates show a clear message instead of a price', async ({ page }) => {
    await page.goto('nameliai/rukas' + q());
    await expect(page.getByTestId('pricebox').getByTestId('breakdown')).toContainText('užimtas');
  });
});

test.describe('cabin pages @cabin', () => {
  for (const [slug, name] of [['rukas', 'Rūkas'], ['silas', 'Šilas'], ['krantas', 'Krantas'], ['liepa', 'Liepa'], ['toluma', 'Toluma']]) {
    test(`${name}: title, specs, price table and enquiry link`, async ({ page }) => {
      await page.goto(`nameliai/${slug}`);
      await expect(page.locator('h1')).toHaveText(name);
      await expect(page.getByTestId('specs').locator('div')).toHaveCount(6);
      await expect(page.getByTestId('calendar').locator('table')).toBeVisible();
      await expect(page.locator('.ptable tbody tr')).toHaveCount(2);
      await expect(page.getByTestId('cabin-cta')).toHaveAttribute('href', new RegExp(`cabin=${slug}`));
    });
  }
});

test.describe('booking enquiry @booking-form', () => {
  test('empty submit shows Lithuanian errors and nothing is sent', async ({ page }) => {
    const requests = []; page.on('request', r => r.method() === 'POST' && requests.push(r));
    await page.goto('uzklausa');
    await page.getByTestId('submit').click();
    await expect(page.getByTestId('form-error')).toBeVisible();
    await expect(page.getByLabel('Vardas')).toHaveAttribute('aria-invalid', 'true');
    await expect(page.getByTestId('success')).toHaveCount(0);
    expect(requests).toHaveLength(0);
  });
  test('booked cabin is refused with a helpful message', async ({ page }) => {
    await page.goto('uzklausa' + q({ cabin: 'rukas' }));
    await expect(page.getByTestId('avail-error')).toContainText('užimtas');
  });
  test('prefilled valid enquiry shows the total and the demo success', async ({ page }) => {
    await page.goto('uzklausa' + q({ cabin: 'silas', sauna: '1' }));
    await expect(page.getByTestId('summary').getByTestId('total')).toHaveText(eur(388));
    await page.getByLabel('Vardas').fill('Testas');
    await page.getByLabel('El. paštas').fill('testas@example.com');
    await page.getByTestId('consent').check();
    await page.getByTestId('submit').click();
    await expect(page.getByTestId('form-success')).toBeVisible();
    await expect(page.getByTestId('form-success')).toContainText('demonstracinė');
  });
  test('gift voucher needs an amount of at least 50 €', async ({ page }) => {
    await page.goto('uzklausa');
    await page.getByText('Dovanų kuponas').click();
    await page.getByLabel('Kupono suma, €').fill('20');
    await page.getByLabel('Vardas').fill('Testas');
    await page.getByLabel(/Telefono numeris/).fill('+370 600 00000');
    await page.getByTestId('consent').check();
    await page.getByTestId('submit').click();
    await expect(page.getByLabel('Kupono suma, €')).toHaveAttribute('aria-invalid', 'true');
    await page.getByLabel('Kupono suma, €').fill('100');
    await page.getByTestId('submit').click();
    await expect(page.getByTestId('form-success')).toBeVisible();
  });
});

test.describe('cabin catalogue and stay @catalogue', () => {
  test('catalogue shows five individual compositions with prices', async ({ page }) => {
    await page.goto('nameliai/');
    for (const s of ['rukas', 'silas', 'krantas', 'liepa', 'toluma']) await expect(page.getByTestId(`cat-${s}`)).toBeVisible();
    await expect(page.getByTestId('cat-toluma')).toContainText('nuo 189 €');
    await page.getByTestId('cat-liepa').getByRole('link', { name: 'Liepa' }).click();
    await expect(page.locator('h1')).toHaveText('Liepa');
  });
  test('home index links every cabin; stay page lists extras with prices', async ({ page }) => {
    await page.goto('./');
    await expect(page.getByTestId('cabin-index').locator('li')).toHaveCount(5);
    await page.goto('poilsis');
    await expect(page.locator('h1')).toHaveText('Poilsis');
    await expect(page.locator('main')).toContainText('60 €');
  });
});

test.describe('availability calendar @calendar', () => {
  test('booked nights are disabled; two clicks pick dates and update the price', async ({ page }) => {
    await page.goto('nameliai/silas' + q());
    const cal = page.getByTestId('calendar');
    await expect(cal.locator('.cal__month')).toContainText('2027');
    await expect(cal.locator('[data-day="2027-06-18"]')).toBeDisabled();
    await expect(cal.locator('[data-day="2027-06-18"]')).toHaveClass(/is-booked/);
    await cal.locator('[data-day="2027-06-22"]').click();
    await cal.locator('[data-day="2027-06-24"]').click();
    await expect(page).toHaveURL(/in=2027-06-22.*out=2027-06-24/);
    await expect(page.getByTestId('pricebox').getByTestId('total')).toHaveText(eur(288)); // 2 × (109 + 20) + 30
  });
  test('check-out cannot run across a booked night', async ({ page }) => {
    await page.goto('nameliai/silas' + q());
    const cal = page.getByTestId('calendar');
    await cal.locator('[data-day="2027-06-15"]').click();
    await expect(cal.locator('[data-day="2027-06-18"]')).toBeEnabled(); // check-out on the arrival day of the next guest is fine
    await expect(cal.locator('[data-day="2027-06-19"]')).toBeDisabled();
  });
});

test.describe('conditions @conditions', () => {
  test('all conditions are listed in one place', async ({ page }) => {
    await page.goto('pries-atvykstant');
    const c = page.getByTestId('conditions');
    await expect(c.locator('dt')).toHaveCount(7);
    await expect(c).toContainText('15:00');
    await expect(c).toContainText('Atšaukimas');
  });
});

test.describe('languages @i18n', () => {
  test('switching language keeps the selected dates', async ({ page }, info) => {
    await page.goto('nameliai/silas' + q());
    if (info.project.name === 'mobile') await page.getByTestId('nav-toggle').click();
    await page.getByTestId('lang-switch').click();
    await expect(page).toHaveURL(/en\/cabins\/silas\?.*in=2027-06-11/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.getByTestId('pricebox').getByTestId('total')).toHaveText(/€328/);
    await expect(page.locator('link[hreflang=lt]')).toHaveAttribute('href', /nameliai\/silas/);
  });
});

test.describe('directions @directions', () => {
  test('map loads only after a click', async ({ page }) => {
    await page.goto('pries-atvykstant');
    const map = page.getByTestId('map');
    await expect(map.locator('iframe')).toHaveCount(0);
    await map.getByRole('button', { name: 'Rodyti žemėlapį' }).click();
    await expect(map.locator('iframe')).toHaveAttribute('src', /openstreetmap/);
  });
});

test.describe('reduced motion @reduced-motion', () => {
  test('plan lights and card appear without motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('./' + q());
    const td = await page.locator('#plan-silas .win').evaluate(el => parseFloat(getComputedStyle(el).transitionDuration));
    expect(td).toBeLessThan(0.05);
    await page.getByTestId('pin-silas').click();
    const anim = await page.getByTestId('cabin-card').evaluate(el => el.getAnimations().map(a => a.effect.getTiming().duration));
    expect(anim.every(d => d < 50)).toBe(true);
  });
});

test.describe('cabin gallery @gallery', () => {
  test('photo opens enlarged, arrows switch, Escape closes and returns focus', async ({ page }) => {
    await page.goto('nameliai/rukas');
    const btn = page.locator('.zoom[data-zoom="2"]');
    await btn.click();
    const lb = page.getByTestId('lightbox');
    await expect(lb).toBeVisible();
    await expect(lb.locator('.lb__cap')).toHaveText('Svetainė su langais į mišką');
    await expect(lb.locator('.lb__count')).toHaveText('3 / 5');
    await page.keyboard.press('ArrowRight');
    await expect(lb.locator('.lb__count')).toHaveText('4 / 5');
    await expect(lb.locator('.lb__img')).toHaveAttribute('alt', 'Lova prie lango');
    await page.keyboard.press('Escape');
    await expect(lb).toBeHidden();
    await expect(btn).toBeFocused();
  });
});

test.describe('filters and saved choices @search', () => {
  test('dog filter: only Šilas and Liepa remain suitable', async ({ page }) => {
    await page.goto('./');
    await search(page, { pet: true });
    await expect(page.getByTestId('plan-result')).toContainText('Laisvi 2 iš 5');
    for (const s of ['rukas', 'krantas', 'toluma']) await expect(page.getByTestId(`pin-${s}`)).toHaveClass(/is-unfit/);
    for (const s of ['silas', 'liepa']) await expect(page.getByTestId(`pin-${s}`)).toHaveClass(/is-free/);
  });
  test('dates and guests survive home → cabin page → enquiry', async ({ page }) => {
    await page.goto('./');
    await search(page, { ad: '3' });
    await page.getByTestId('cabin-index').getByRole('link', { name: /Krantas/ }).click();
    await expect(page).toHaveURL(/nameliai\/krantas\?.*in=2027-06-11.*ad=3/);
    const box = page.getByTestId('pricebox');
    await expect(box.getByLabel('Atvykimas')).toHaveValue('2027-06-11');
    await expect(box.getByLabel('Suaugę')).toHaveValue('3');
    await page.goto(page.url().replace('nameliai/krantas', 'uzklausa') + '&cabin=krantas');
    await expect(page.getByLabel('Namelis')).toHaveValue('krantas');
    await expect(page.getByTestId('booking-form').getByLabel('Suaugę')).toHaveValue('3');
  });
});

test.describe('full enquiry path @booking-form', () => {
  test('search → plan card → enquiry with extras → demo success', async ({ page }) => {
    await page.goto('./');
    await search(page);
    await page.getByTestId('pin-silas').click();
    await page.getByTestId('cabin-card').getByRole('link', { name: 'Siųsti užklausą' }).click();
    await expect(page).toHaveURL(/uzklausa\?.*cabin=silas/);
    await expect(page.getByLabel('Namelis')).toHaveValue('silas');
    await page.getByTestId('booking-form').getByLabel(/Pirtis/).check();
    await expect(page.getByTestId('summary').getByTestId('total')).toHaveText(eur(388));
    await page.getByLabel('Vardas').fill('Testas');
    await page.getByLabel('El. paštas').fill('testas@example.com');
    await page.getByTestId('consent').check();
    await page.getByTestId('submit').click();
    await expect(page.getByTestId('form-success')).toBeVisible();
  });
});

test.describe('signature motion @reduced-motion', () => {
  test('reduced motion: no intro, plan fully drawn, no shutters', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('./');
    await expect(page.locator('html')).not.toHaveClass(/intro/);
    await expect(page.locator('.mist')).toBeHidden();
    await page.getByTestId('plan').scrollIntoViewIfNeeded();
    await expect(page.getByTestId('plan')).not.toHaveClass(/pre|run/);
    await page.goto('nameliai/');
    const anim = await page.locator('[data-testid=cat-krantas] .cat__a').evaluate(el => getComputedStyle(el).animationName);
    expect(anim).toBe('none');
  });
  test('intro plays once per session; plan is clickable while it draws', async ({ page }) => {
    await page.goto('./');
    await expect(page.locator('html')).toHaveClass(/intro/);
    await expect(page.getByTestId('plan')).toHaveClass(/pre/);
    await page.getByTestId('plan').scrollIntoViewIfNeeded();
    await expect(page.getByTestId('plan')).toHaveClass(/run/);
    await page.getByTestId('pin-silas').click({ force: true });
    await expect(page.getByTestId('cabin-card')).toBeVisible();
    await expect(page.getByTestId('plan')).not.toHaveClass(/run/, { timeout: 8000 });
    await page.goto('./');
    await expect(page.locator('html')).not.toHaveClass(/intro/);
  });
});

test.describe('phone path: calendar → price → enquiry @booking-form', () => {
  test.use({ viewport: { width: 360, height: 780 }, isMobile: true, hasTouch: true });
  test('dates from the calendar and an extra reach the enquiry; 44px targets', async ({ page }) => {
    await page.goto('nameliai/silas' + q());
    const cal = page.getByTestId('calendar');
    const day = cal.locator('[data-day="2027-06-22"]');
    expect((await day.boundingBox()).width).toBeGreaterThanOrEqual(44);
    await day.click();
    await cal.locator('[data-day="2027-06-24"]').click();
    const pb = page.getByTestId('pricebox');
    // tap the checkbox square itself: the label row covering it is the 44px target
    const tub = pb.getByLabel(/Kubilas/);
    await tub.evaluate(e => e.scrollIntoView({ block: 'center', behavior: 'instant' })); // clear of the sticky price bar
    const box = await tub.boundingBox();
    const row = await pb.locator('label', { hasText: 'Kubilas' }).boundingBox();
    expect(row.height).toBeGreaterThanOrEqual(44);
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    await expect(tub).toBeChecked();
    await expect(pb.getByTestId('total')).toHaveText(eur(358)); // 288 + 70
    await pb.getByTestId('cabin-cta').click();
    await expect(page).toHaveURL(/uzklausa\?.*in=2027-06-22.*out=2027-06-24/);
    await expect(page.getByLabel('Namelis')).toHaveValue('silas');
    await expect(page.getByTestId('summary').getByTestId('total')).toHaveText(eur(358));
    await page.getByLabel('Vardas').fill('Testas');
    await page.getByLabel('El. paštas').fill('testas@example.com');
    await page.getByTestId('consent').check();
    await page.getByTestId('submit').click();
    await expect(page.getByTestId('form-success')).toBeVisible();
  });
});

test.describe('phone booking bar on cabin pages @booking-form', () => {
  test.use({ viewport: { width: 390, height: 780 }, isMobile: true, hasTouch: true });
  test('leads to the calendar without dates, shows the total with dates, steps aside at the price box', async ({ page }) => {
    await page.goto('nameliai/krantas');
    const bar = page.getByTestId('cabin-bar');
    await expect(bar).toContainText('nuo 139 €');
    await expect(bar.getByRole('link')).toHaveText('Pasirinkti datas');
    await bar.getByRole('link').click();
    await expect(page.getByTestId('pricebox')).toBeInViewport();
    await expect(bar).toBeHidden();
    await page.goto('nameliai/krantas?in=2027-07-02&out=2027-07-05');
    await expect(bar).toContainText('3 naktys');
    await expect(bar).toContainText(eur(547)); // Fri 179 + Sat 179 + Sun 159 (summer +20, weekend +20) + cleaning 30
    await expect(bar.getByRole('link')).toHaveAttribute('href', /uzklausa\?cabin=krantas&in=2027-07-02&out=2027-07-05/);
  });
});

test.describe('nearest free dates when the chosen ones are taken @search', () => {
  test('home: nothing free for 6 guests → suggestions from the availability data, one click applies them', async ({ page }) => {
    await page.goto('?in=2026-12-31&out=2027-01-02&ad=6'); // only Toluma sleeps 6; it is booked 2026-12-30 → 2027-01-02
    await page.getByRole('button', { name: 'Rodyti laisvus namelius' }).click();
    await expect(page.getByTestId('plan-result')).toContainText('nėra');
    const alts = page.getByTestId('alt-dates');
    await expect(alts.getByRole('button')).toHaveCount(3);
    await expect(alts).toContainText('Toluma');
    await alts.getByRole('button').first().click();
    await expect(page.getByTestId('plan-result')).toContainText('Laisvi 1 iš 5');
    await expect(page).toHaveURL(/in=2026-12-28&out=2026-12-30/);
  });
  test('cabin page: a booked stay offers the nearest free dates of the same length', async ({ page }) => {
    await page.goto('nameliai/krantas' + q()); // Krantas is booked 2027-06-11 → 14
    const pb = page.getByTestId('pricebox');
    await pb.getByTestId('alt-dates').getByRole('button', { name: /birželio 8–10/ }).click();
    await expect(page).toHaveURL(/in=2027-06-08&out=2027-06-10/);
    await expect(pb.getByTestId('total')).toHaveText(eur(348)); // Tue 159 + Wed 159 (summer) + cleaning 30
  });
});
