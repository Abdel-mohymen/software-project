/**
 * GIU Travel Platform (NomadAtlas) — Milestone 2 Live Smoke Test
 * Zero dependencies (Node 18+ built-in fetch).
 *
 * Usage (while backend runs on :4000 and frontend runs on :3000):
 *   node smoke-test.js
 */

const BE = process.env.BE_URL || 'http://localhost:4000';
const FE = process.env.FE_URL || 'http://localhost:3000';

class CookieJar {
  constructor() {
    this.map = new Map();
  }
  updateFromResponse(res) {
    const setCookies =
      typeof res.headers.getSetCookie === 'function'
        ? res.headers.getSetCookie()
        : res.headers.get('set-cookie')
          ? [res.headers.get('set-cookie')]
          : [];
    for (const raw of setCookies) {
      const pair = String(raw).split(';')[0];
      const eq = pair.indexOf('=');
      if (eq > 0) {
        this.map.set(pair.slice(0, eq).trim(), pair.slice(eq + 1).trim());
      }
    }
  }
  header() {
    return Array.from(this.map.entries())
      .map(([k, v]) => `${k}=${v}`)
      .join('; ');
  }
}

async function req(url, opts = {}, jar = null) {
  const headers = { ...(opts.headers || {}) };
  if (jar && jar.header()) {
    headers.Cookie = jar.header();
  }
  if (opts.body && typeof opts.body === 'object' && !(opts.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
    opts = { ...opts, body: JSON.stringify(opts.body) };
  }
  const res = await fetch(url, { ...opts, headers });
  if (jar) jar.updateFromResponse(res);
  const ct = res.headers.get('content-type') || '';
  let data = null;
  if (ct.includes('application/json')) {
    data = await res.json().catch(() => null);
  } else if (ct.includes('application/pdf')) {
    data = Buffer.from(await res.arrayBuffer());
  } else {
    data = await res.text().catch(() => '');
  }
  return { status: res.status, headers: res.headers, data };
}

const results = [];
function record(name, ok, detail = '') {
  results.push({ name, ok, detail });
  const icon = ok ? 'PASS' : 'FAIL';
  console.log(`[${icon}] ${name}${detail ? ` — ${detail}` : ''}`);
}

async function ensureSampleFlight(adminJar) {
  const search = await req(
    `${BE}/api/flights/search?departureAirport=CAI&arrivalAirport=CDG&departureDate=2026-12-20`,
  );
  if (search.data?.outbound?.[0]) return search.data.outbound[0];

  // Auto-seed an airline, airline moderator, flight, and Economy cabin for testing
  const airlinesRes = await req(`${BE}/api/airlines`, {}, adminJar);
  let airline = Array.isArray(airlinesRes.data) ? airlinesRes.data[0] : null;
  if (!airline) {
    const createdAir = await req(
      `${BE}/api/airlines`,
      {
        method: 'POST',
        body: {
          name: 'Nomad Air Egypt',
          code: 'NA',
        },
      },
      adminJar,
    );
    airline = createdAir.data;
  }
  if (!airline?._id) return null;

  const modEmail = `airmod_${Date.now()}@giu-test.com`;
  const modPass = 'Password123';
  await req(
    `${BE}/api/admin/moderators`,
    {
      method: 'POST',
      body: {
        name: 'Smoke Airline Mod',
        email: modEmail,
        temporaryPassword: modPass,
        role: 'airline_moderator',
        providerId: airline._id,
      },
    },
    adminJar,
  );

  const modJar = new CookieJar();
  await req(
    `${BE}/api/auth/login`,
    { method: 'POST', body: { email: modEmail, password: modPass } },
    modJar,
  );
  await req(
    `${BE}/api/auth/change-password`,
    { method: 'PATCH', body: { currentPassword: modPass, newPassword: 'NewPassword123' } },
    modJar,
  );

  const fl = await req(
    `${BE}/api/flights`,
    {
      method: 'POST',
      body: {
        flightNumber: `NA${String(Date.now()).slice(-3)}`,
        departureAirport: 'CAI',
        arrivalAirport: 'CDG',
        departureTimeLocal: '2026-12-20T09:00',
        arrivalTimeLocal: '2026-12-20T13:30',
      },
    },
    modJar,
  );

  if (fl.data?._id) {
    await req(
      `${BE}/api/flights/${fl.data._id}/cabins`,
      {
        method: 'POST',
        body: {
          category: 'Economy',
          seatCount: 100,
          price: 320,
          freeBaggageCount: 1,
          maxBagWeightKg: 23,
        },
      },
      modJar,
    );
  }

  const retry = await req(
    `${BE}/api/flights/search?departureAirport=CAI&arrivalAirport=CDG&departureDate=2026-12-20`,
  );
  if (!retry.data?.outbound?.[0]) {
    console.log('   [debug seed]', {
      airline: airline?._id,
      flStatus: fl.status,
      flData: fl.data,
      searchStatus: retry.status,
      searchData: retry.data,
    });
  }
  return retry.data?.outbound?.[0] || null;
}

(async () => {
  console.log(`\nRunning NomadAtlas M2 Smoke Test against FE=${FE} and BE=${BE}...\n`);

  // 1. Frontend Home (ISR)
  try {
    const r = await req(`${FE}/`);
    record(
      'FE Home (/) responds 200 with NomadAtlas',
      r.status === 200 && String(r.data).includes('NomadAtlas'),
      `status=${r.status}`,
    );
  } catch (e) {
    record('FE Home (/) responds 200 with NomadAtlas', false, e.message);
  }

  // 2. Middleware protection without cookies
  try {
    const r = await req(`${FE}/admin`, { redirect: 'manual' });
    const loc = r.headers.get('location') || '';
    const redirected = [301, 302, 307, 308].includes(r.status) && loc.includes('/login');
    record(
      'Middleware redirects unauthenticated /admin -> /login',
      redirected,
      `status=${r.status}, location=${loc}`,
    );
  } catch (e) {
    record('Middleware redirects unauthenticated /admin -> /login', false, e.message);
  }

  // 3. Register + Login new traveler
  const travelerJar = new CookieJar();
  const email = `smoke_${Date.now()}@giu-test.com`;
  const password = 'Password123';
  try {
    const reg = await req(
      `${BE}/api/auth/register`,
      {
        method: 'POST',
        body: { name: 'Smoke Tester', email, password, termsConsent: true },
      },
      travelerJar,
    );
    const login = await req(
      `${BE}/api/auth/login`,
      { method: 'POST', body: { email, password } },
      travelerJar,
    );
    const me = await req(`${BE}/api/auth/me`, {}, travelerJar);
    record(
      'Traveler Register + Login + httpOnly Cookie /api/auth/me',
      (reg.status === 201 || reg.status === 200) &&
        login.status < 300 &&
        me.status === 200 &&
        me.data?.email === email,
      `reg=${reg.status}, login=${login.status}, role=${me.data?.role}`,
    );
  } catch (e) {
    record('Traveler Register + Login + httpOnly Cookie /api/auth/me', false, e.message);
  }

  // 4. SSR Role Guard: Traveler visiting /admin gets 403 Access Denied
  try {
    const r = await req(`${FE}/admin`, { redirect: 'manual' }, travelerJar);
    const is403Page =
      r.status === 200 && String(r.data).includes('403') && String(r.data).includes('Access Denied');
    record('SSR /admin blocks regular traveler with 403 Access Denied', is403Page, `status=${r.status}`);
  } catch (e) {
    record('SSR /admin blocks regular traveler with 403 Access Denied', false, e.message);
  }

  // 5. Auth Refresh endpoint
  try {
    const r = await req(`${BE}/api/auth/refresh`, { method: 'POST' }, travelerJar);
    record('POST /api/auth/refresh rotates session cleanly', r.status === 200 || r.status === 201, `status=${r.status}`);
  } catch (e) {
    record('POST /api/auth/refresh rotates session cleanly', false, e.message);
  }

  // 8 (run admin login early so we can seed a flight if DB has none yet)
  const adminJar = new CookieJar();
  try {
    const login = await req(
      `${BE}/api/auth/login`,
      { method: 'POST', body: { email: 'admin@giu-travel.com', password: 'Admin1234' } },
      adminJar,
    );
    const analytics = await req(`${BE}/api/admin/analytics`, {}, adminJar);
    const feAdmin = await req(`${FE}/admin`, { redirect: 'manual' }, adminJar);
    const ok =
      login.status < 300 &&
      analytics.status === 200 &&
      feAdmin.status === 200 &&
      !String(feAdmin.data).includes('403 — Access Denied');
    record(
      'Admin Login + /api/admin/analytics + FE /admin renders dashboard',
      ok,
      `login=${login.status}, analytics=${analytics.status}, feAdmin=${feAdmin.status}`,
    );
  } catch (e) {
    record('Admin Login + /api/admin/analytics + FE /admin renders dashboard', false, e.message);
  }

  // 6. Full Flight Booking -> Policy Acceptance -> Dev Test Payment -> Seat -> E-Ticket PDF
  try {
    const flight = await ensureSampleFlight(adminJar);
    if (!flight) {
      record('Flight Hold -> Policy -> confirm-test -> Seat -> E-Ticket PDF', false, 'Could not find or seed a CAI->CDG flight on 2026-12-20');
    } else {
      const cabinCategory = flight.cabins?.[0]?.category || 'Economy';
      const book = await req(
        `${BE}/api/flight-bookings`,
        {
          method: 'POST',
          body: {
            outboundFlightId: flight._id,
            cabinCategory,
            passengers: [
              {
                fullName: 'Smoke Tester',
                dateOfBirth: '1999-05-10',
                passportOrId: 'A12345678',
                passengerType: 'adult',
                extraBags: 0,
              },
            ],
          },
        },
        travelerJar,
      );
      const bookingId = book.data?.booking?._id;
      const accept = await req(
        `${BE}/api/bookings/flight/${bookingId}/accept-policies`,
        { method: 'POST', body: { accepted: true } },
        travelerJar,
      );
      const pay = await req(
        `${BE}/api/payments`,
        { method: 'POST', body: { bookingType: 'flight', bookingId } },
        travelerJar,
      );
      const paymentId = pay.data?.payment?._id;
      const confirm = await req(
        `${BE}/api/payments/${paymentId}/confirm-test`,
        { method: 'POST' },
        travelerJar,
      );
      const seat = await req(
        `${BE}/api/flight-bookings/${bookingId}/seat`,
        { method: 'PATCH', body: { passengerIndex: 0, seatNumber: '14A' } },
        travelerJar,
      );
      const pdf = await req(`${BE}/api/flight-bookings/${bookingId}/e-ticket`, {}, travelerJar);
      const ok =
        book.status < 300 &&
        accept.status < 300 &&
        pay.status < 300 &&
        confirm.status < 300 &&
        confirm.data?.bookingStatus === 'Confirmed' &&
        seat.status < 300 &&
        pdf.status === 200 &&
        (pdf.headers.get('content-type') || '').includes('pdf');
      record(
        'Flight Hold -> Policy -> confirm-test -> Seat -> E-Ticket PDF',
        ok,
        `booking=${book.status}, confirm=${confirm.status} (${confirm.data?.bookingStatus}), seat=${seat.status}, pdf=${pdf.status}`,
      );
    }
  } catch (e) {
    record('Flight Hold -> Policy -> confirm-test -> Seat -> E-Ticket PDF', false, e.message);
  }

  // 7. Itinerary + Intercity Transport Cost + Budget Summary
  try {
    const itn = await req(
      `${BE}/api/itineraries`,
      {
        method: 'POST',
        body: {
          title: 'Smoke Test Egypt Trip',
          countries: ['EG'],
          startDate: '2026-12-20',
        },
      },
      travelerJar,
    );
    const itnId = itn.data?._id;
    const tc = await req(
      `${BE}/api/itineraries/${itnId}/transport-costs`,
      {
        method: 'POST',
        body: {
          dayNumber: 1,
          mode: 'train',
          fromCity: 'cairo',
          toCity: 'alexandria',
          amount: 40,
          currency: 'USD',
        },
      },
      travelerJar,
    );
    const summary = await req(
      `${BE}/api/itineraries/${itnId}/budget-summary?currency=USD`,
      {},
      travelerJar,
    );
    record(
      'Itinerary + Intercity Transport Cost + Budget Summary',
      itn.status < 300 && tc.status < 300 && summary.status === 200,
      `itn=${itn.status}, transport=${tc.status}, summary=${summary.status}`,
    );
  } catch (e) {
    record('Itinerary + Intercity Transport Cost + Budget Summary', false, e.message);
  }

  const passed = results.filter((r) => r.ok).length;
  console.log(`\nSummary: ${passed}/${results.length} checks passed.\n`);
  process.exit(passed === results.length ? 0 : 1);
})();