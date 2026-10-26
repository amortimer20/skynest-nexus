<script lang="ts">
  // A single loop: battery, switch, resistor. Current is V / R, shown in mA,
  // and the dots around the loop move at a speed proportional to it.
  //
  // With controls={false} it is a fixed picture for a slide: the props set the
  // starting values and nothing can change them. pxPerMa scales dot speed so a
  // slide comparing small currents still shows a visible difference.
  const uid = $props.id();

  let {
    volts: startVolts = 3,
    ohms: startOhms = 330,
    closed: startClosed = true,
    electrons: startElectrons = false,
    controls = true,
    pxPerMa = 3.3,
  }: {
    volts?: number;
    ohms?: number;
    closed?: boolean;
    electrons?: boolean;
    controls?: boolean;
    pxPerMa?: number;
  } = $props();

  const voltages = [
    { v: 0, label: "0 V", note: "nothing" },
    { v: 1.5, label: "1.5 V", note: "one AA" },
    { v: 3, label: "3 V", note: "two AA" },
    { v: 3.3, label: "3.3 V", note: "RedBoard 3V3" },
    { v: 4.5, label: "4.5 V", note: "three AA" },
    { v: 9, label: "9 V", note: "9-volt battery" },
  ];

  const resistances = [
    { r: 0, label: "0 Ω", note: "bare wire" },
    { r: 100, label: "100 Ω", note: "" },
    { r: 220, label: "220 Ω", note: "" },
    { r: 330, label: "330 Ω", note: "your kit's resistor" },
    { r: 1000, label: "1 kΩ", note: "1,000 Ω" },
    { r: 10000, label: "10 kΩ", note: "10,000 Ω" },
  ];

  // The props are starting values only, so capturing them once is intended.
  // svelte-ignore state_referenced_locally
  let vIndex = $state(Math.max(0, voltages.findIndex((o) => o.v === startVolts)));
  // svelte-ignore state_referenced_locally
  let rIndex = $state(Math.max(0, resistances.findIndex((o) => o.r === startOhms)));
  // svelte-ignore state_referenced_locally
  let closed = $state(startClosed);
  // svelte-ignore state_referenced_locally
  let electrons = $state(startElectrons);

  let volts = $derived(voltages[vIndex].v);
  let ohms = $derived(resistances[rIndex].r);
  let short = $derived(closed && ohms === 0 && volts > 0);
  let milliamps = $derived(
    !closed || volts === 0 ? 0 : ohms === 0 ? Infinity : (volts / ohms) * 1000,
  );

  function formatMilliamps(ma: number): string {
    if (ma === 0) return "0.0";
    if (ma < 1) return ma.toFixed(2);
    return ma.toFixed(1);
  }

  let readout = $derived(short ? "SHORT" : `${formatMilliamps(milliamps)} mA`);
  let amps = $derived(
    short
      ? ""
      : milliamps === 0
        ? "= 0 A"
        : `= ${(milliamps / 1000).toFixed(milliamps < 1 ? 5 : 4)} A`,
  );
  let status = $derived(
    !closed
      ? "The loop is open. Nothing flows, however hard the battery pushes."
      : volts === 0
        ? "No push, so nothing flows."
        : short
          ? "Short circuit: nothing holds the current back. A real battery gets hot and a real board gets damaged."
          : "Current flows around the whole loop.",
  );

  // Loop geometry, clockwise from the top-left corner. Clockwise is
  // conventional current: out of the battery's + terminal at the top.
  const L = 60, R = 360, T = 40, B = 210;
  const W = R - L, H = B - T;
  const PERIMETER = 2 * (W + H);
  const DOTS = 20;

  function pointAt(s: number): [number, number] {
    let d = ((s % PERIMETER) + PERIMETER) % PERIMETER;
    if (d < W) return [L + d, T];
    d -= W;
    if (d < H) return [R, T + d];
    d -= H;
    if (d < W) return [R - d, B];
    d -= W;
    return [L, B - d];
  }

  // Default pxPerMa: 90 mA (9 V across 100 Ω) is ~300 px/s.
  const SHORT_SPEED = 700;

  let offset = $state(0);
  let speed = $derived(
    short ? SHORT_SPEED : milliamps * pxPerMa,
  );

  // Runs even under prefers-reduced-motion: the dots' speed is the reading
  // students compare, and school laptops often have Windows animation effects
  // turned off, which would freeze every loop on the page.
  $effect(() => {
    let last = performance.now();
    let frame = requestAnimationFrame(function tick(now) {
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      offset += (electrons ? -1 : 1) * speed * dt;
      frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  });

  let dots = $derived(
    Array.from({ length: DOTS }, (_, i) =>
      pointAt(offset + (i * PERIMETER) / DOTS),
    ),
  );

  let flowColor = $derived(
    short
      ? "var(--skynest-red)"
      : electrons
        ? "var(--eds-gold)"
        : "var(--color-theme)",
  );
</script>

<div class="circuit-loop">
  <svg
    viewBox="0 0 420 250"
    role="img"
    aria-label={`A loop with a ${voltages[vIndex].label} battery, a switch that is ${closed ? "closed" : "open"}, and a ${resistances[rIndex].label} resistor. Current: ${short ? "short circuit" : readout}.`}
  >
    <!-- Wire -->
    <rect
      x={L}
      y={T}
      width={W}
      height={H}
      fill="none"
      stroke={short ? "var(--skynest-red)" : "gray"}
      stroke-width="3"
    />

    <!-- Moving charge -->
    {#if closed && volts > 0}
      {#each dots as [x, y]}
        <circle cx={x} cy={y} r="4.5" fill={flowColor} />
      {/each}
    {/if}

    <!-- Battery on the left side, + at the top -->
    <rect x={L - 26} y="104" width="52" height="42" class="mask" />
    <!-- Long plate is +, short thick plate is − -->
    <line x1={L - 22} y1="118" x2={L + 22} y2="118" stroke="white" stroke-width="3" />
    <line x1={L - 11} y1="132" x2={L + 11} y2="132" stroke="white" stroke-width="7" />
    <line x1={L} y1="104" x2={L} y2="118" stroke="gray" stroke-width="3" />
    <line x1={L} y1="132" x2={L} y2="146" stroke="gray" stroke-width="3" />
    <text x={L - 30} y="124" class="label" text-anchor="end">+</text>
    <text x={L - 30} y="140" class="label" text-anchor="end">&minus;</text>
    <text x={L + 30} y="129" class="small">{voltages[vIndex].label}</text>

    <!-- Switch on the top wire -->
    <rect x="182" y={T - 34} width="56" height="40" class="mask" />
    <line x1="170" y1={T} x2="186" y2={T} stroke="gray" stroke-width="3" />
    <line x1="234" y1={T} x2="250" y2={T} stroke="gray" stroke-width="3" />
    <circle cx="186" cy={T} r="4" fill="white" />
    <circle cx="234" cy={T} r="4" fill="white" />
    <line
      x1="186"
      y1={T}
      x2={closed ? 234 : 228}
      y2={closed ? T : T - 26}
      stroke="white"
      stroke-width="3"
    />
    <text x="210" y={T + 22} class="small" text-anchor="middle">
      {closed ? "closed" : "open"}
    </text>

    <!-- Resistor on the right side -->
    <rect x={R - 16} y="88" width="32" height="74" class="mask" />
    {#if ohms === 0}
      <line x1={R} y1="88" x2={R} y2="162" stroke={short ? "var(--skynest-red)" : "gray"} stroke-width="3" />
    {:else}
      <polyline
        points={`${R},88 ${R},96 ${R + 10},101 ${R - 10},111 ${R + 10},121 ${R - 10},131 ${R + 10},141 ${R - 10},151 ${R},156 ${R},162`}
        fill="none"
        stroke="white"
        stroke-width="3"
        stroke-linejoin="round"
      />
    {/if}
    <text x={R - 22} y="129" class="small" text-anchor="end">
      {resistances[rIndex].label}
    </text>

    <!-- Meter -->
    <text x="210" y="122" text-anchor="middle" class="readout" fill={short ? "var(--skynest-red)" : "var(--color-theme)"}>
      {readout}
    </text>
    <text x="210" y="146" text-anchor="middle" class="small">{amps}</text>

    <text x="210" y="240" text-anchor="middle" class="small">
      {electrons ? "Showing electron flow: − to +" : "Showing conventional current: + to −"}
    </text>
  </svg>

  {#if controls}
  <p class="status mt-2 mb-3" class:text-danger={short} aria-live="polite">{status}</p>

  <div class="controls">
    <fieldset>
      <legend>Voltage (the push)</legend>
      <div class="btn-group flex-wrap" role="group">
        {#each voltages as option, i}
          <input
            type="radio"
            class="btn-check"
            name={`${uid}-v`}
            id={`${uid}-v${i}`}
            value={i}
            bind:group={vIndex}
          />
          <label class="btn btn-sm btn-outline-light choice" for={`${uid}-v${i}`} title={option.note}>
            {option.label}
          </label>
        {/each}
      </div>
      <div class="note">{voltages[vIndex].note}</div>
    </fieldset>

    <fieldset>
      <legend>Resistance (the narrow pipe)</legend>
      <div class="btn-group flex-wrap" role="group">
        {#each resistances as option, i}
          <input
            type="radio"
            class="btn-check"
            name={`${uid}-r`}
            id={`${uid}-r${i}`}
            value={i}
            bind:group={rIndex}
          />
          <label class="btn btn-sm btn-outline-light choice" for={`${uid}-r${i}`} title={option.note}>
            {option.label}
          </label>
        {/each}
      </div>
      <div class="note">{resistances[rIndex].note || " "}</div>
    </fieldset>

    <fieldset>
      <legend>Switch and view</legend>
      <button class="btn btn-sm btn-outline-light me-2" onclick={() => (closed = !closed)}>
        {closed ? "Open the switch" : "Close the switch"}
      </button>
      <button class="btn btn-sm btn-outline-light" onclick={() => (electrons = !electrons)}>
        {electrons ? "Show conventional current" : "Show electron flow"}
      </button>
    </fieldset>
  </div>
  {/if}
</div>

<style>
  .circuit-loop {
    max-width: 560px;
    margin: 0 auto;
  }
  svg {
    width: 100%;
    height: auto;
    background: var(--skynest-darker);
    border-radius: 0.5rem;
  }
  .mask {
    fill: var(--skynest-darker);
  }
  .label {
    fill: white;
    font-size: 20px;
    font-weight: bold;
  }
  .small {
    fill: lightgray;
    font-size: 13px;
  }
  .readout {
    font-size: 30px;
    font-weight: bold;
  }
  .status {
    min-height: 3em;
    text-align: center;
  }
  .controls {
    display: grid;
    gap: 0.75rem;
  }
  .btn-check:checked + .choice {
    background-color: var(--color-theme);
    border-color: var(--color-theme);
    color: var(--skynest-darker);
  }
  fieldset legend {
    font-size: 0.95rem;
    margin-bottom: 0.25rem;
  }
  .note {
    font-size: 0.85rem;
    color: gray;
    min-height: 1.3em;
  }
</style>
