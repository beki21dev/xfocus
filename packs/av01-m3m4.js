/* ET-AV01 Modules 3 and 4: AC fundamentals, test equipment. Built-in pack. */


/* m3f: impedance triangle */
function impU() {
  var r = +$w("ir").value;
  var x = +$w("ix").value;
  var z = Math.sqrt(r * r + x * x);

  $w("irv").textContent = r + " Ω";
  $w("ixv").textContent = x + " Ω";
  $w("ib2").style.width = Math.round(r / z * 100) + "%";
  $w("io").textContent =
    "Z = √(R² + X²) = " + z.toFixed(1) + " Ω" +
    " · phase angle " + Math.abs(Math.atan2(x, r) * 180 / Math.PI).toFixed(0) + "°" +
    " · PF = R/Z = " + (r / z).toFixed(2) +
    (x > 0 ? " · current lags" : x < 0 ? " · current leads" : " · in phase");
}

/* m3j: resonance sweep (L = 0.1 H, C = 10 µF, R = 10 Ω, supply 10 V) */
function resU() {
  var f = +$w("rf").value;
  var xl = 2 * Math.PI * f * 0.1;
  var xc = 1 / (2 * Math.PI * f * 1e-5);
  var z = Math.sqrt(100 + Math.pow(xl - xc, 2));
  var i = 10 / z;

  $w("rfv").textContent = f + " Hz";
  $w("rb").style.width = Math.min(i * 100, 100) + "%";
  $w("ro").textContent =
    "XL = " + xl.toFixed(0) + " Ω" +
    " · XC = " + xc.toFixed(0) + " Ω" +
    " · Z = " + z.toFixed(0) + " Ω" +
    " · I = " + i.toFixed(2) + " A" +
    (Math.abs(xl - xc) < 8 ? "  ← resonance: Z = R, current is maximum" : "");
}

/* m3s: transformer turns ratio (N1 = 500, V1 = 230 V) */
function trU() {
  var n = +$w("tn").value;
  var vs = 230 * n / 500;

  $w("tnv").textContent = n + " turns";
  $w("to").textContent =
    "V2 = 230 × N2/N1 = " + vs.toFixed(0) + " V " +
    "(" + (n > 500 ? "step up" : n < 500 ? "step down" : "1:1") + ")" +
    " · a 2 A load on the secondary makes the primary draw about " + (2 * vs / 230).toFixed(2) + " A (ideal)";
}

/* h = returns the widget HTML, i = runs once after it is on the page */
var WIDGETS = {
  m3f: {
    h: function () {
      return '<b>Try it: resistance and reactance don’t add directly</b><br>' +
        'R <input type="range" id="ir" min="1" max="20" value="3" oninput="impU()" aria-label="Resistance"> <b id="irv"></b><br>' +
        'Net X (XL − XC) <input type="range" id="ix" min="-20" max="20" value="4" oninput="impU()" aria-label="Net reactance"> <b id="ixv"></b>' +
        '<div class="bar"><i class="ac" id="ib2" style="width:0"></i></div>' +
        '<div id="io" class="mut"></div>';
    },
    i: function () { impU(); }
  },
  m3j: {
    h: function () {
      return '<b>Try it: sweep the frequency (L = 0.1 H, C = 10 µF, R = 10 Ω)</b><br>' +
        'f <input type="range" id="rf" min="50" max="300" value="60" oninput="resU()" aria-label="Frequency"> <b id="rfv"></b>' +
        '<div class="bar"><i class="ac" id="rb" style="width:0"></i></div>' +
        '<div id="ro" class="mut"></div>';
    },
    i: function () { resU(); }
  },
  m3s: {
    h: function () {
      return '<b>Try it: turns ratio (N1 = 500, V1 = 230 V)</b><br>' +
        'N2 <input type="range" id="tn" min="10" max="1000" step="10" value="50" oninput="trU()" aria-label="Secondary turns"> <b id="tnv"></b>' +
        '<div id="to" class="mut" style="margin-top:8px"></div>';
    },
    i: function () { trU(); }
  }
};
function $w(id) { return document.getElementById(id); }
SE.addPack(Object.assign({
 "id": "av01-m3m4",
 "title": "ET-AV01 · M3 AC Fundamentals & M4 Test Equipment",
 "lessons": [
  {
   "id": "m3a",
   "mod": "Module 3 · AC Fundamentals",
   "t": "Why aircraft use AC",
   "key": "AC can be stepped up or down by transformers, so it travels far cheaply; AC motors are simpler and need no brushes.",
   "teach": [
    "DC pushes electrons one way. AC pushes them back and forth many times a second. Because AC keeps changing, a transformer can step its voltage up or down, so AC can be sent over long distances more readily and more cheaply than DC.",
    "Large aircraft run many electrical units, so power demand is big. AC devices, especially motors, are smaller and simpler, and most AC motors have no brushes, so they need less maintenance than DC motors.",
    "Circuit breakers work well at high altitude on AC. On DC the arcing is so bad that breakers must be replaced often. Many 24 V DC aircraft still need some 400-cycle AC, and an inverter changes DC to AC."
   ],
   "facts": [
    "Light aircraft and cars use DC, compatible with batteries",
    "Inverter: DC to AC",
    "AC meters show the effective value; ratings are effective values unless stated"
   ]
  },
  {
   "id": "m3b",
   "mod": "Module 3 · AC Fundamentals",
   "t": "Period, frequency and cycle",
   "key": "f = 1/T. One cycle is 360° with two alternations. Cycles per revolution = number of pole pairs.",
   "teach": [
    "A generator coil sweeping past a north pole and then a south pole produces one cycle: the voltage rises from zero to a positive maximum, falls through zero to a negative maximum, and returns to zero. That is 360° and two alternations, positive and negative. The polarity reverses each half cycle, so the electrons flow one way and then the other.",
    "Period T is the time for one cycle (seconds, ms or µs). Frequency f is cycles per second, in hertz. The higher the frequency, the shorter the period: f = 1/T.",
    "In a generator the number of cycles per revolution equals the number of pole pairs, so frequency = cycles per revolution × revolutions per second."
   ],
   "facts": [
    "Period: measured in seconds, ms or µs",
    "Frequency unit: hertz (Hz) = cycles per second",
    "Cycle = 360°; two alternations (positive and negative)",
    "Sine wave usually drawn starting at zero"
   ]
  },
  {
   "id": "m3c",
   "mod": "Module 3 · AC Fundamentals",
   "t": "Phase, lead and lag",
   "key": "Same time and direction = in phase. The wave that peaks first leads. 180° apart = out of phase.",
   "teach": [
    "Phase compares two sine waves, in degrees. If both rise, peak, fall and cross zero at the same moments in the same direction, they are in phase. If one reaches its maximum first, it leads and the other lags. The gap is stated in degrees.",
    "A 360° difference looks identical, so those waves are in phase. At 180° they hit their peaks at the same time but in opposite directions, so they are out of phase.",
    "The comparison can be between voltages from two alternators, or between the current and voltage from the same source."
   ],
   "facts": [
    "Reach maxima and minima together, same direction = in phase",
    "First to peak = leads, the other lags",
    "360° apart = in phase; 180° apart = out of phase",
    "Phase is measured in degrees"
   ]
  },
  {
   "id": "m3d",
   "mod": "Module 3 · AC Fundamentals",
   "t": "Instantaneous, peak, RMS and peak-to-peak",
   "key": "RMS = 0.707 × peak. Peak = 1.41 × RMS. Peak-to-peak ÷ 2 = peak. Meters read RMS.",
   "teach": [
    "Instantaneous: the value at any instant. It is zero at 0°, maximum at 90°, zero at 180°, maximum in the opposite direction at 270° and zero at 360°. Peak is the largest instantaneous value.",
    "Effective (RMS): the AC value that heats a resistor like the same DC. 24 V AC at 2 A gives the same heat as 24 V DC at 2 A. RMS = 0.707 × peak, so peak = 1.41 × RMS. A 110 V AC supply peaks near 155 V (110 × 1.41).",
    "Peak-to-peak is the top-to-bottom distance. Oscilloscopes make it easy to read, but divide it by two to get the peak for calculations. Most AC meters and ratings use effective values."
   ],
   "facts": [
    "Maximum positive at 90°, maximum negative at 270°",
    "Effective value = RMS",
    "Peak-to-peak ÷ 2 = peak",
    "110 V × 1.41 = 155 V maximum",
    "Exam recall: average over a full cycle = 0; half-cycle average = 0.637 × peak; v = Vm sin ωt"
   ]
  },
  {
   "id": "m3e",
   "mod": "Module 3 · AC Fundamentals",
   "t": "Other waveforms and harmonics",
   "key": "Square wave = fundamental + odd harmonics only. Sawtooth = odd and even.",
   "teach": [
    "Fourier showed that any repeating wave can be built from sine waves of the right size, frequency and phase. The lowest-frequency one is the fundamental. Harmonics are sine waves at two, three, four times that frequency, and so on.",
    "A perfect square wave has vertical sides and a flat top, with an infinite number of odd harmonics and no even ones. A good copy needs the fundamental plus the odd harmonics from the 3rd to the 19th. Using fewer harmonics rounds off the sides.",
    "A square wave is a test signal. If the system responds badly at high frequencies the sides slope; badly at low frequencies the flat tops curve.",
    "A sawtooth rises at a linear rate, then falls back rapidly; it has both odd and even harmonics. A triangular wave rises and falls linearly in each half cycle. Lower harmonics shape the rise, higher harmonics the decay."
   ],
   "facts": [
    "Square wave: odd harmonics only",
    "Sawtooth: odd and even harmonics",
    "Fundamental = lowest-frequency sine wave",
    "Square test wave: sloping sides = poor high-frequency response; curved tops = poor low-frequency response"
   ]
  },
  {
   "id": "m3f",
   "mod": "Module 3 · AC Fundamentals",
   "t": "Impedance and the impedance triangle",
   "key": "Z = √(R² + X²). R and X act at right angles, so they add like triangle sides.",
   "teach": [
    "In DC, resistance is the only opposition. In AC, coils and capacitors also oppose current: reactance (XL = 2πfL, XC = 1/(2πfC)). The total opposition is impedance Z, in ohms. With resistance only, Z = R and I = E/Z behaves exactly like DC.",
    "R and X cannot be added directly because the voltages across them are a quarter-cycle apart. Draw R along and X up. Z is the hypotenuse of the right triangle, so Z = √(R² + X²), by Pythagoras."
   ],
   "facts": [
    "Impedance symbol Z, unit ohm",
    "AC Ohm’s law: I = E/Z",
    "Resistance only: Z = R",
    "DC formulas apply to AC only when the circuit is resistance only",
    "Exam recall: conductance G = 1/R"
   ]
  },
  {
   "id": "m3g",
   "mod": "Module 3 · AC Fundamentals",
   "t": "Series R-L, R-C and R-L-C circuits",
   "key": "Z = √(R² + (XL − XC)²). XL bigger: voltage leads. XC bigger: current leads. Drops add as vectors.",
   "teach": [
    "Series R-L: Z = √(R² + XL²), current lags the voltage. Series R-C: Z = √(R² + XC²), current leads the voltage. Series R-L-C: Z = √(R² + (XL − XC)²), because XL and XC pull in opposite directions and partly cancel.",
    "The notes’ example: XC = 7 Ω, XL = 10 Ω, R = 4 Ω gives Z = √(16 + 9) = 5 Ω. XL is bigger than XC, so the voltage leads the current.",
    "The voltage drops have to be added as vectors too: E = √(ER² + (EL − EC)²). A plain sum of the drops does not equal the applied voltage. Convert µF to farads before finding XC."
   ],
   "facts": [
    "Series R-C: current leads voltage",
    "Series R-L: current lags voltage",
    "XL > XC: voltage leads current",
    "Add voltage drops by vector addition"
   ]
  },
  {
   "id": "m3h",
   "mod": "Module 3 · AC Fundamentals",
   "t": "Parallel R-L, R-C and R-L-C circuits",
   "key": "Same voltage on each branch. IT = √(IR² + (IL − IC)²). Parallel R-L: total current lags.",
   "teach": [
    "In parallel every branch sees the same voltage. Find each branch current: IR = E/R, IL = E/XL, IC = E/XC. IR is in phase with the voltage, IL lags and IC leads. They are at right angles, so add them as vectors.",
    "The notes’ example: IR = 0.11 A and IL = 0.0584 A give IT = √(0.11² + 0.0584²), about 0.125 A, which lags the voltage. For R-L-C: IT = √(IR² + (IL − IC)²).",
    "The impedance formula is modified for parallel circuits, and µF must be converted to farads before finding XC."
   ],
   "facts": [
    "Parallel R-L: total current lags voltage",
    "Parallel R-C: total current leads voltage",
    "Branch voltage is the same in every parallel branch",
    "Convert µF to F first"
   ]
  },
  {
   "id": "m3i",
   "mod": "Module 3 · AC Fundamentals",
   "t": "Power in AC circuits",
   "key": "True power P (W) = I²R. Apparent power S (VA) = V × I. PF = P/S.",
   "teach": [
    "Some of the current’s effort goes into resistance (real work and heat) and some into reactance (energy swapped back and forth). True power is the working part, in watts: P = I²R, what a wattmeter reads. Apparent power S = V × I, in volt-amperes, covers the whole circuit.",
    "Power factor is true power divided by apparent power. Purely resistive: 0° phase shift, PF 1 (100%). Purely inductive: 90° and PF 0. The greater the phase shift, the lower the PF.",
    "The notes’ example: 50 V, 5 A, R = 8 Ω. P = 5² × 8 = 200 W. S = 50 × 5 = 250 VA. PF = 200/250 = 0.8, or 80%.",
    "A low PF loads the supply and wastes capacity. Aircraft AC alternators typically operate at a PF of 90% to 100%."
   ],
   "facts": [
    "True power: watts, P = I²R",
    "Apparent power: volt-amperes, S = VI",
    "PF = true power ÷ apparent power",
    "Alternator PF typically 90–100%",
    "Exam recall: S = VI, P = VI cosφ, Q = VI sinφ; purely capacitive circuit: real power zero"
   ]
  },
  {
   "id": "m3j",
   "mod": "Module 3 · AC Fundamentals",
   "t": "Series and parallel resonance",
   "key": "At resonance XL = XC and Z = R. fr = 1/(2π√LC). Series: current maximum. Parallel: line current minimum.",
   "teach": [
    "XL rises with frequency and XC falls. At one frequency they are equal and opposite and cancel, leaving only R. That frequency is fr = 1/(2π√(LC)).",
    "Series resonance (an “acceptor” circuit): Z = R, so the current is greatest, voltage and current are in phase (PF = 1). VL and VC are equal and can be many times the supply voltage.",
    "Parallel resonance (a “rejector” circuit): IL and IC are equal and opposite, so the line current drops to IR (or to zero with only L and C). A large circulating current flows round the L-C loop, and the impedance is very high."
   ],
   "facts": [
    "fr = 1/(2π√(LC))",
    "Series resonance = acceptor circuit",
    "Parallel resonance = rejector circuit",
    "At resonance: XL = XC",
    "Exam recall: parallel R-L-C at resonance: power factor unity"
   ]
  },
  {
   "id": "m3k",
   "mod": "Module 3 · AC Fundamentals",
   "t": "Q, bandwidth and the tank circuit",
   "key": "Q = X/R. High Q = narrow bandwidth. Bandwidth is measured between the 0.707 current points.",
   "teach": [
    "Q is a quality figure: power stored in the reactance divided by power wasted in the resistance, Q = X/R. In a series resonant circuit the voltage across L or C is Q times the supply voltage. In a parallel one the current in L or C is Q times the supply current.",
    "A high Q means a narrow bandwidth, so the circuit picks out one frequency sharply. Bandwidth is measured between the 0.707 current points, which are the half-power points, since 0.707² = 0.5.",
    "A tank circuit is a parallel L-C circuit that resonates at one frequency. Its commonest use is tuning radio transmitters and receivers, and it can also serve as load impedance in RF amplifier outputs."
   ],
   "facts": [
    "Q = X/R = Pstored/Pdissipated",
    "Bandwidth between 0.707 current points = half-power points",
    "Tank circuit: tuning radios"
   ]
  },
  {
   "id": "m3l",
   "mod": "Module 3 · AC Fundamentals",
   "t": "Filters: low-pass, high-pass, band-pass, band-stop",
   "key": "Low-pass passes below cut-off. High-pass above. Band-pass a band. Band-stop blocks a band.",
   "teach": [
    "A filter passes some frequencies and attenuates the rest, using L and C whose reactance changes with frequency: XL = 2πfL rises with frequency and XC = 1/(2πfC) falls.",
    "Low-pass: a series inductor (low reactance to low frequencies, so they pass) and a shunt capacitor (low reactance to high frequencies, so they are diverted away). High-pass: a series capacitor passes high frequencies and a shunt inductor shorts low frequencies away.",
    "Cascading several sections makes the cut-off sharper. Band-pass passes a limited band and blocks above and below. Band-stop blocks a band and passes everything above and below."
   ],
   "facts": [
    "Low pass: passes below cut-off",
    "High pass: passes above cut-off",
    "Band pass: passes a limited band",
    "Band stop: blocks a band",
    "Filters are four-terminal networks"
   ]
  },
  {
   "id": "m3m",
   "mod": "Module 3 · AC Fundamentals",
   "t": "Passive and active filters",
   "key": "Passive: R, L, C only, no power, no gain. Active: op-amps with R and C, gain, no inductors.",
   "teach": [
    "Passive filters use only resistors, capacitors and inductors, no amplifying parts. Pros: no power supply, work at very high frequencies, handle larger voltages and currents, little noise. Cons: no signal gain, impedance matching can be poor, and the inductors needed are expensive, bulky and hard to tune; complex ones are hard to design.",
    "Active filters put op-amps with resistors and capacitors in the feedback loop. Pros: high input impedance, low output impedance, any gain, easier design, no inductors. Cons: need power, high-frequency performance limited by the gain-bandwidth product, and the amplifier adds noise.",
    "The Sallen-Key low-pass filter is a common active example: the parts that set the cut-off frequency also affect Q."
   ],
   "facts": [
    "Passive: no power supply, no gain",
    "Active: op-amp, R and C, no inductors",
    "Active limit: gain-bandwidth product",
    "Sallen-Key = active low-pass"
   ]
  },
  {
   "id": "m3n",
   "mod": "Module 3 · AC Fundamentals",
   "t": "Three-phase basics",
   "key": "Three equal sine voltages, 120° apart. Phases a, b, c are red, yellow, blue.",
   "teach": [
    "Single phase uses two wires. A three-phase supply has three voltage sources and three wires. Their voltages are the same frequency and spaced equally, 120° (360°/3) apart.",
    "Take a single-loop generator and add two more loops 120° apart, each with its own slip rings and brushes, and you have a three-phase generator. The phases are a, b, c, colour-coded red, yellow and blue.",
    "In a practical generator the loops become coils (windings). Connecting the windings in different ways reduces the number of slip rings needed."
   ],
   "facts": [
    "120° between phases",
    "a, b, c = red, yellow, blue",
    "Same frequency, equally spaced"
   ]
  },
  {
   "id": "m3o",
   "mod": "Module 3 · AC Fundamentals",
   "t": "Star and delta connections",
   "key": "Delta: VL = Vp, IL = √3 × Ip, 3 wires. Star: VL = √3 × Vp, IL = Ip, neutral current is zero if balanced.",
   "teach": [
    "Delta: the windings are joined end to start in a ring. Only three terminals are needed, so three conductors carry the energy. The winding voltages are the line voltages, and the line current is √3 times the phase current.",
    "Star: one end of each winding joins at a common neutral point. With equal loads the three currents sum to zero, so the neutral current is zero: a balanced load. Line voltage is √3 times phase voltage and leads the phase voltage by 30°.",
    "In delta, the line current lags the phase current by 30°. The notes use Kirchhoff’s second law (voltage) for the star line voltage and the first law (current) for delta line currents."
   ],
   "facts": [
    "Delta: IL = √3 × Ip, three conductors",
    "Delta: only line voltages are available",
    "Star: neutral current zero when balanced",
    "Star line voltage leads phase voltage by 30°",
    "Exam recall: Y-Y connection = both windings joined at star points"
   ]
  },
  {
   "id": "m3p",
   "mod": "Module 3 · AC Fundamentals",
   "t": "Three-phase power",
   "key": "Balanced: P = √3 × VL × IL × cosφ. Unbalanced: add each phase’s power.",
   "teach": [
    "In an unbalanced system the total power is the sum of the individual phase powers. In a balanced system each phase carries the same, so P = 3 × Vp × Ip × cosφ, where φ is the phase angle.",
    "Using the star and delta relationships, both reduce to the same line formula: P = √3 × VL × IL × cosφ, with cosφ the power factor.",
    "The notes’ example: line voltage 110 V, line current 12 A, PF 0.8 gives P = 1.732 × 110 × 12 × 0.8, about 1.83 kW. In delta with a 6 A line current the phase current is 6/√3, about 3.46 A."
   ],
   "facts": [
    "P = √3 VL IL cosφ",
    "Unbalanced: sum of phase powers",
    "Delta: Ip = IL/√3"
   ]
  },
  {
   "id": "m3q",
   "mod": "Module 3 · AC Fundamentals",
   "t": "Transformer principle and construction",
   "key": "Two windings on a low-reluctance laminated core. Changing primary current induces voltage in the secondary.",
   "teach": [
    "A transformer moves energy from one circuit to another through inductively coupled windings. A changing current in the primary makes a changing magnetic field, and that field induces a voltage in the secondary. The turns ratio sets the output voltage; going up is “step up”, going down is “step down”.",
    "The windings sit on a common low-reluctance core of steel laminations, so nearly all the flux links both windings and very little leaks. A sinusoidal primary current makes a sinusoidal flux in the core.",
    "Core type: U-shaped and I or L-shaped laminations, staggered, make a single circular magnetic circuit; windings may be on one limb or split across two. Shell type: T and U laminations make a three-limbed core. Single-phase: both windings on the centre limb. Three-phase: each phase on its own limb. It costs more but the two magnetic paths suit large currents."
   ],
   "facts": [
    "Core: laminated steel, low reluctance",
    "Core type: single magnetic circuit",
    "Shell type: three limbs, suits large current",
    "Primary = input, secondary = output"
   ]
  },
  {
   "id": "m3r",
   "mod": "Module 3 · AC Fundamentals",
   "t": "Transformer symbols, dot codes and core markings",
   "key": "Dots = in phase. Three lines = laminated iron (low frequency). Dashed = ferrite. No lines = air core.",
   "teach": [
    "The basic symbol shows a primary and a secondary winding. The two dots mark the terminals that are in phase with each other. One circuit in the notes shows a 180° change between primary and secondary, another shows none.",
    "Core markings follow frequency. Three lines between the windings: laminated iron core, used at low frequencies such as AC power supply. Dashed lines: ferrite core, medium to high frequencies. No lines: air core, very high frequency (VHF) and above.",
    "Two secondary windings with dots in opposite positions are wound in opposite directions: the top of one is positive while the top of the other is negative."
   ],
   "facts": [
    "Dot terminals are in phase",
    "Three lines: laminated iron, low frequency",
    "Dashed lines: ferrite, medium to high frequency",
    "No lines: air core, VHF and above"
   ]
  },
  {
   "id": "m3s",
   "mod": "Module 3 · AC Fundamentals",
   "t": "Turns ratio, voltages and currents",
   "key": "E1/E2 = N1/N2. Step up voltage = step down current. Ideal power in = power out.",
   "teach": [
    "The voltage ratio equals the turns ratio: E1/E2 = N1/N2, so E2 = E1 × N2/N1. More turns on the secondary: step up. Fewer: step down.",
    "A transformer adds no energy, it only changes its form. Power (volts × amps) stays the same, so if the voltage goes up the current goes down by the same ratio, and vice versa. There cannot be more power in the secondary than the primary.",
    "For long-distance transmission the voltage is stepped up to reduce the line loss, and stepped down at the point of use."
   ],
   "facts": [
    "E1/E2 = N1/N2",
    "Power is conserved: V × I stays the same",
    "Voltage up means current down"
   ]
  },
  {
   "id": "m3t",
   "mod": "Module 3 · AC Fundamentals",
   "t": "Transformer losses and efficiency",
   "key": "Iron losses (hysteresis, eddy), copper losses (I²R), flux leakage. Efficiency up to about 98%.",
   "teach": [
    "Losses are very small, about 98% efficiency is easy, but every transformer has some. Three groups: iron (core) losses, copper losses and flux leakage losses.",
    "Iron losses: hysteresis (continual magnetising and demagnetising, worse at higher frequency or flux density; reduced with a narrow-loop core material such as stalloy, permalloy or mumetal) and eddy currents (circulating currents in the core, proportional to the square of the frequency; reduced by laminating the core).",
    "Copper losses are the I²R losses in the windings. They depend on the currents and winding resistance, not on the supply frequency."
   ],
   "facts": [
    "Iron losses: hysteresis and eddy current",
    "Core materials: stalloy, permalloy, mumetal",
    "Eddy loss ∝ frequency squared; laminate to reduce",
    "Copper loss = I²R, independent of frequency"
   ]
  },
  {
   "id": "m3u",
   "mod": "Module 3 · AC Fundamentals",
   "t": "Transformer at no-load and under load",
   "key": "No-load: small magnetising current lags 90°. Load: primary current rises to match the secondary ampere-turns.",
   "teach": [
    "No-load: the primary draws a small current. The loss current (resistance, hysteresis, eddy currents) is in phase with the applied voltage. The magnetising current, which makes the flux, lags the voltage by 90° because the primary is highly inductive. The primary current is their vector sum.",
    "The induced secondary emf depends on the rate of change of flux, so it lags the flux by 90°; the flux already lags the voltage by 90°, so the secondary voltage is 180° out of phase with the applied voltage.",
    "Running below the rated frequency lowers the reactance and the primary current rises. Do not operate below the minimum rated frequency without reducing the applied voltage.",
    "Under load: the secondary current makes a flux that opposes the primary flux. That lowers the primary inductance, so the primary current rises (the load component) until the primary ampere-turns equal the secondary ampere-turns. Total primary current is the vector sum of the no-load and load currents; under normal load the no-load part is negligible."
   ],
   "facts": [
    "Magnetising current lags voltage by 90°",
    "Loss current is in phase with voltage",
    "No-load secondary voltage is 180° out of phase with the primary",
    "Don’t run below rated frequency without reducing voltage"
   ]
  },
  {
   "id": "m3v",
   "mod": "Module 3 · AC Fundamentals",
   "t": "Transformer applications",
   "key": "Power, instrument, voltage (PT), current (CT: never open the secondary), autotransformer (one winding, no isolation).",
   "teach": [
    "Power transformers step voltage up for transmission and down for use. They add no energy: volts times amps stays the same.",
    "Instrument transformers step the high system voltage and current down so ordinary meters and protective relays can be used; meters are generally designed for 5 A and 110 V. The voltage (potential) transformer has fewer turns on the secondary and is connected across phase and ground.",
    "Current transformers sense generator line current. A ring-type transformer uses the power lead as the primary. The sides are marked H1 and H2, with H1 toward the generator. The secondary must never be left open while the system runs: dangerously high voltage and overheating. Fit a jumper if it is left unused.",
    "An autotransformer has only one winding with at least three taps. Advantages: smaller, lighter, cheaper, lower leakage reactance and losses, more VA for a given size. Disadvantage: no electrical isolation between primary and secondary. Example: 230 V in, 110–120 V out."
   ],
   "facts": [
    "CT markings: H1 and H2, H1 toward generator",
    "Never leave a CT secondary open",
    "Instrument meters designed for 5 A and 110 V",
    "Autotransformer: one winding, no isolation"
   ]
  },
  {
   "id": "m4a",
   "mod": "Module 4 · Electrical Test Equipment",
   "t": "The d’Arsonval movement and shunts",
   "key": "The same moving-coil movement makes the ammeter, voltmeter and ohmmeter. A shunt in parallel carries the extra current.",
   "teach": [
    "The d’Arsonval movement is a current-measuring device: a coil in a permanent magnet’s field. More current makes a stronger coil field, more rotation, and the pointer deflects in proportion to the current. Ammeter and voltmeter are both current meters; they differ in how they are connected. The ohmmeter has its own battery (self-excited).",
    "Current sensitivity is the current needed for full-scale deflection (1 mA sensitivity means 1 mA for full scale, 0.5 mA for half scale). Movement resistance is the DC resistance of the coil wire.",
    "To measure more than the movement’s current, add a shunt resistor in parallel to bypass the extra. Example: a 1 mA, 50 Ω movement used for 10 mA. The shunt carries 9 mA, the coil carries 1 mA. Both are in parallel, so the voltage across them is equal: Rsh = (1 mA × 50 Ω) / 9 mA ≈ 5.6 Ω."
   ],
   "facts": [
    "Self-excited meters have their own power source; externally excited meters use the circuit’s",
    "Current sensitivity = current for full-scale deflection",
    "Shunt = parallel resistor bypassing excess current",
    "Meters must not change the circuit they measure",
    "Exam recall: the hair spring gives the controlling force in an analog meter"
   ]
  },
  {
   "id": "m4b",
   "mod": "Module 4 · Electrical Test Equipment",
   "t": "Ammeters: ranges and precautions",
   "key": "Ammeter in series, never across a source. Start on the highest range. Observe polarity.",
   "teach": [
    "A multirange ammeter switches in a different shunt for each range. With the 1 mA movement, the 10 mA range shunt carries 9 mA and the 100 mA range shunt carries 99 mA. Each shunt is worked out the same way.",
    "Precautions: (1) connect in series with the element being measured; (2) never connect across a source such as a battery or generator, because the ammeter’s resistance is extremely low, especially on high ranges, and a huge current will flow; (3) choose a range large enough, start at the highest range and work down, with most accurate readings at about half-scale; milliammeters have been ruined by trying to measure amperes; (4) observe polarity, since reversed current deflects the needle backwards and can bend it."
   ],
   "facts": [
    "Ammeter: series connection",
    "Never across a voltage source",
    "Start at the highest range, most accurate near half-scale",
    "Observe polarity"
   ]
  },
  {
   "id": "m4c",
   "mod": "Module 4 · Electrical Test Equipment",
   "t": "Voltmeters: multipliers, sensitivity and loading",
   "key": "Voltmeter in parallel. A multiplier resistor in series drops the excess voltage. Sensitivity in Ω/V. Use a high-resistance voltmeter.",
   "teach": [
    "The voltmeter uses the same movement but adds a series multiplier resistor RM to drop the voltage the coil cannot handle. Example: a 50 µA, 1000 Ω movement drops 50 mV at full scale. For a 1 V full scale, RM must drop 950 mV: RM = 0.95 V / 50 µA = 19 kΩ, total resistance 20 kΩ.",
    "Voltmeter sensitivity is resistance per volt: this meter has 20 kΩ/V on every range, because full-scale current is always 50 µA. Total resistance for a range = sensitivity × full-scale volts, so a 10 V range has 200 kΩ total. (The notes subtract 20 kΩ to get RM = 180 kΩ, which doesn’t take the coil resistance into account, so don’t rely on that figure. Subtracting the 1 kΩ coil gives about 199 kΩ.) One multiplier per range.",
    "A voltmeter is connected in parallel. If unsure, start on the highest range and work down, and check polarity first. A low-resistance voltmeter shunts current and changes the circuit’s voltage reading, so use a high-resistance meter."
   ],
   "facts": [
    "Voltmeter: parallel connection",
    "Multiplier resistor RM in series with the movement",
    "Sensitivity = Ω per volt",
    "Use a high-resistance voltmeter to prevent loading"
   ]
  },
  {
   "id": "m4d",
   "mod": "Module 4 · Electrical Test Equipment",
   "t": "The ohmmeter",
   "key": "Own battery. Open leads = infinity (zero current). Shorted leads = zero ohms (full scale). Zero it before each use and measure with power off.",
   "teach": [
    "The ohmmeter is a meter movement, a battery and a variable resistor in series. Connect the leads across an unknown resistor and the battery drives a current through the coil, so the deflection depends on the resistance. Open leads: no current, pointer at infinity. Shorted leads: full current, pointer at zero.",
    "The zero-adjust variable resistor compensates for battery ageing: short the leads and set the pointer to exactly zero before each use. The scale is a “back-off” scale: zero is at the right (full deflection) and infinity at the left, so values decrease from left to right.",
    "Example from the notes: a 1.5 V battery with a 50 µA, 1000 Ω movement needs 1.5 V / 50 µA = 30 kΩ total, so the zero-adjust is 29 kΩ. A 120 kΩ resistor makes the total 150 kΩ and the current 10 µA, which is 20% of full scale.",
    "Ranges R×1 to R×1M multiply the scale reading: a 20 reading on R×100 is 2 kΩ. Low resistances need higher ohmmeter current; the shunt resistance in each range equals the centre-scale reading. To check a resistor, remove it from the circuit with power off, so there are no parallel paths."
   ],
   "facts": [
    "Ohmmeter is self-excited (own battery)",
    "Open leads: infinity; shorted leads: zero",
    "Zero the meter before each use",
    "Measure with the component isolated and power removed"
   ]
  },
  {
   "id": "m4e",
   "mod": "Module 4 · Electrical Test Equipment",
   "t": "The megger (insulation tester)",
   "key": "A high-range ohmmeter with a hand-cranked generator. Tests insulation at high voltage. Opposed coils A and B, no springs.",
   "teach": [
    "The megger (megohmmeter) is a high-range ohmmeter with a hand-driven DC generator. It tests insulation resistance and high resistances, and ground, continuity and short-circuit tests. Its advantage over an ohmmeter is that it applies a high, breakdown-level voltage, so insulation that would leak under electrical stress shows up.",
    "Two parts share a permanent magnet: the generator and an opposed-coil instrument. Coil A is in series with R3 and the unknown Rx and tends to turn the pointer clockwise; coil B tends to turn it counterclockwise. There are no restraining springs, so with the generator off the pointer floats anywhere.",
    "Open terminals: no current in coil A, so coil B alone sets the pointer at infinity. Shorted terminals: coil A’s current is large and the pointer rests at zero (R3 limits the current so there is no damage). The reading doesn’t depend on the generator voltage because both coils are affected equally.",
    "Types: variable-pressure (output depends on crank speed) and constant-pressure (a centrifugal governor or slip clutch holds the voltage once above slip speed). Also electronic (battery), manual (hand-operated) and motor-operated. Test voltages: 250, 500 or 1000 Vdc for low voltage equipment (below 600 V); 2500 or 5000 Vdc for high voltage equipment. Uses: insulation of motors, cables and generator windings."
   ],
   "facts": [
    "Megger = high-range ohmmeter + hand-driven DC generator",
    "Opposed coils A and B, no restraining springs",
    "Constant-pressure type uses a centrifugal governor or slip clutch",
    "LV tests: 250, 500, 1000 Vdc; HV tests: 2500, 5000 Vdc"
   ]
  },
  {
   "id": "m4f",
   "mod": "Module 4 · Electrical Test Equipment",
   "t": "AC meters: why DC meters fail and rectifier meters",
   "key": "A DC moving-coil meter reads zero on AC. A rectifier first makes it DC. Half-wave 0.45, full-wave 0.9.",
   "teach": [
    "A permanent-magnet moving coil follows the polarity of the current. On AC the current reverses too fast for the coil to follow, so it sits at the average position, which is zero. The meter reads zero on AC.",
    "Fix: add a rectifier (half-wave or full-wave) ahead of the movement. The movement responds to the average of the pulsating DC, and the scale is calibrated to show RMS or peak.",
    "Rectifier-type meters are widely used because they cost less than electrodynamometer types and are about as accurate. Thermocouple types are more delicate but are widely used at very high frequencies. A multiplier resistor limits the current to protect the movement.",
    "Half-wave: the AC sensitivity is 0.45 times the DC sensitivity. Full-wave (bridge rectifier): 0.9 times."
   ],
   "facts": [
    "DC meter on AC reads zero (average)",
    "Rectifier: half-wave 0.45, full-wave 0.9",
    "Scale calibrated to show RMS or peak",
    "Multiplier resistor limits the current"
   ]
  },
  {
   "id": "m4g",
   "mod": "Module 4 · Electrical Test Equipment",
   "t": "Electrodynamometer, moving-iron and thermocouple meters",
   "key": "Electrodynamometer: air-core coils, AC and DC, used for wattmeters. Moving iron: vane repulsion, AC and DC. Thermocouple: heater and RMS, good at high frequency.",
   "teach": [
    "Electrodynamometer: like the moving-coil meter but the permanent magnet is replaced by an air-core electromagnet (a stationary coil). The field is made by the same current as the moving coil. With no iron it works on AC and DC: when the current reverses, both coils reverse, so the needle always moves the same way.",
    "Moving iron vane: induced magnetism, not a permanent magnet. Two iron vanes, one fixed (tapered) and one movable, sit in a solenoid. Current magnetises both vanes with the same polarity, so they repel; the movable vane turns against a spring through an angle proportional to the current. Repulsion is always the same direction, so it works on AC or DC. Damping uses an aluminium vane in a restricted air space. As an ammeter: few turns of heavy wire. As a voltmeter: many turns of small wire. On DC it has an error from residual magnetism (reverse and average). Accuracy 0.5% on AC, widely used in AC power circuits, but it needs more power than a d’Arsonval meter, so it is seldom used in high-resistance, low-power circuits.",
    "Thermocouple: a heater element heats a junction of two different metals; the emf produced is roughly proportional to the temperature difference and to the RMS value of the heater current. A moving-coil meter reads that DC. Works on AC and DC and is accurate at very high frequency. The bridge type (about 100 mA to 1 A) uses two thermocouples and no separate heater."
   ],
   "facts": [
    "Electrodynamometer: air-core, AC and DC",
    "Moving iron: repulsion between vanes, AC and DC",
    "Moving iron voltmeter: many turns; ammeter: few turns",
    "Thermocouple: heater, RMS, high frequency"
   ]
  },
  {
   "id": "m4h",
   "mod": "Module 4 · Electrical Test Equipment",
   "t": "Multimeters, wattmeters, Wheatstone bridge and bond testers",
   "key": "DMM: higher input resistance, easier to read. Wattmeter: two elements, electrodynamometer. Wheatstone: balance or measure change. Bond tester finds disbonds.",
   "teach": [
    "Analog multimeters (VOM) combine volts, ohms and milliamps in one single-coil movement with several scales that are not always easy to read, and their internal resistance can load the circuit. Digital multimeters (DMM, DVM) are easier to read, more accurate and have higher input resistance, so less loading.",
    "A wattmeter measures electric power, the product of voltage and current, so it needs two elements. It is usually an electrodynamometer: the movable coil with a series resistor is the voltage element, the stationary coils are the current element. Deflection is proportional to voltage × current. It reads up-scale even when the current reverses, so it measures AC or DC power.",
    "The Wheatstone bridge has two uses: adjust it to balance to find an unknown resistor when the other three are known, or measure the output voltage change when one resistor changes with temperature, pressure or shape.",
    "Bond testers check adhesive bonds in metals, composites and plastics. The handheld bond tester described has three modes and can detect delaminations, disbonds, crushed or damaged core, porosity and foreign objects."
   ],
   "facts": [
    "DMM: higher input resistance than analog",
    "Wattmeter: two elements (voltage coil, current coils)",
    "Wheatstone: balance for unknown R, or measure changes",
    "Bond tester: delaminations, disbonds, damaged core"
   ]
  },
  {
   "id": "m4i",
   "mod": "Module 4 · Electrical Test Equipment",
   "t": "Logic probes, frequency counters and signal generators",
   "key": "Logic probe: high (red), low (green), pulses (amber), tri-state (all off). Counter: counts events in a set time. RF generator: oscillator, amplifier, attenuator, control.",
   "teach": [
    "A logic probe is a handheld pen-like probe that shows the logic state of a digital line, usually with an LED. It is low cost and mostly powered by the circuit under test. It can indicate up to four states: logic high (typically red), logic low (typically green), pulses (a third colour, possibly amber) and tri-state (all indicators off).",
    "A digital frequency meter counts the events in a periodic signal during a set interval, then shows the count and resets. Block diagram: time base, main gate (opened and closed by a flip-flop), counter, display and reset. Low frequencies are often measured with deflection-type meters (resonant circuit or ratiometer).",
    "An audio frequency generator creates sine, square and triangle waves in the sub-audio, audio and ultrasonic ranges, and has an output level control. An RF signal generator has four blocks: oscillator (today normally a frequency synthesizer), amplifier, attenuator (keeps the output impedance and lets the level be set accurately) and control (processors, remote control)."
   ],
   "facts": [
    "Logic probe states: high, low, pulses, tri-state",
    "Typical colours: red, green, amber, all off",
    "Frequency meter: time base, main gate, counter, display",
    "RF generator: oscillator, amplifier, attenuator, control"
   ]
  },
  {
   "id": "m4j",
   "mod": "Module 4 · Electrical Test Equipment",
   "t": "The oscilloscope and tracing a sine wave",
   "key": "The CRT electron beam is bent by deflection plates. A sawtooth sweeps it left to right; the input signal moves it up and down.",
   "teach": [
    "The oscilloscope shows waveform shape, phase relationships, amplitude and duration. A bench scope has a cathode-ray tube (CRT): a vacuum tube whose electron gun fires a narrow beam at a phosphor screen that glows where it strikes. A heated cathode emits electrons, the control grid voltage sets the beam intensity, acceleration anodes speed the electrons and the focusing anode narrows the beam to a point.",
    "Deflection plates steer the beam. Zero voltage on a plate leaves the beam unaffected; a negative voltage repels the beam away from that plate; a positive voltage attracts it. An internal sawtooth voltage on the horizontal plates sweeps the beam from left to right at a steady rate set by its frequency. Then the beam quickly returns and is blanked: the flyback.",
    "To trace a sine wave, the signal goes to the vertical plates (moving the beam up and down by its instantaneous value) while the sawtooth sweeps horizontally. Peak value sets how far above the centre line the beam moves.",
    "Controls: horizontal position and vertical position move the trace; focus gives a fine point; intensity is brightness. Don’t leave intensity high when the beam is stationary as a dot, because the screen can be damaged."
   ],
   "facts": [
    "CRT: heated cathode, control grid, acceleration anodes, focusing anode",
    "Sawtooth on horizontal plates; return = flyback (blanked)",
    "Control grid voltage sets beam intensity",
    "Don’t leave a bright stationary dot"
   ]
  },
  {
   "id": "m4k",
   "mod": "Module 4 · Electrical Test Equipment",
   "t": "Troubleshooting basics: terms, voltage, current and continuity",
   "key": "Short = unintended low-resistance path. Open = no complete path. Voltmeter in parallel, ammeter in series, ohmmeter with power off.",
   "teach": [
    "Troubleshooting is the systematic process of recognising symptoms, identifying the possible cause and locating the failed component or conductor. Definitions: a short circuit is an unintentional low-resistance path (high current, burn-out); an open circuit is an incomplete path (infinite resistance); continuity is an unbroken path; discontinuity is a break.",
    "Voltage: measure across the component, with the correct DC or AC setting. Red lead in the positive jack, black in the negative, red on the more positive side. If unsure, start on the highest range and move down, with the best readings near mid-scale. Meters shunt some current, mainly older analog ones.",
    "Current: break the circuit and insert the ammeter in series, positive side toward the positive source. Its small internal resistance can usually be neglected.",
    "Resistance and continuity: check a resistor with it disconnected from the circuit. A good connection reads near zero; an open or a poor connection (such as an over-crimped pin) reads infinity or very high. Don’t touch the probes or circuit while measuring, because your body adds a parallel path."
   ],
   "facts": [
    "Short: unintentional low-resistance path",
    "Open: incomplete path, infinite resistance",
    "Red lead + jack, black lead − jack",
    "Don’t touch probes while measuring resistance"
   ]
  },
  {
   "id": "m4l",
   "mod": "Module 4 · Electrical Test Equipment",
   "t": "Checking capacitors and inductors",
   "key": "Capacitor: remove, discharge, watch the ohmmeter needle go from short toward infinity. Inductor: open reads infinity; good reads coil resistance.",
   "teach": [
    "Capacitors fail two ways: complete failure (a short through a broken-down dielectric, or an open) or gradual degradation. To test one with an ohmmeter, remove it from the circuit and short its leads to discharge it. Connect the ohmmeter: the needle first shows a short, then as the capacitor charges from the meter’s battery it moves toward infinity and ends at open circuit. A bigger capacitance takes longer.",
    "If the needle stays at a low resistance, the capacitor is shorted. If it never reaches a high resistance but stops at some intermediate value, the dielectric is deteriorating and leaking.",
    "The common inductor failure is an open. Remove it from the circuit and test it alone: an open reads infinite resistance; a good coil reads its winding resistance. An overheated inductor can melt the wire insulation and short some turns, reducing the effective number of turns; that needs other test equipment."
   ],
   "facts": [
    "Discharge the capacitor first",
    "Good capacitor: short, then infinity",
    "Intermediate reading = leaky dielectric",
    "Inductor open = infinite resistance"
   ]
  },
  {
   "id": "m4m",
   "mod": "Module 4 · Electrical Test Equipment",
   "t": "Finding open and short faults",
   "key": "Series open: the voltmeter across the open part reads the full supply. Series short: more current. Parallel short: blows the fuse, use an ohmmeter.",
   "teach": [
    "Series open: no current flows, so no voltage drops across the good parts. A voltmeter across a good lamp reads zero. Across the open resistor it reads the full supply (Kirchhoff’s voltage law), because the high-resistance voltmeter completes the circuit, though the current is too small to light the lamp.",
    "Ohmmeter on an open series circuit: switch off power and isolate the part. Across a good component the meter reads a resistance, so it has continuity; across the open component it reads infinity, a discontinuity.",
    "Series short: current is greater than normal. Shorts come from chafed wires, wrong (too long) screws that penetrate a bundle, or pinched wires when closing panels, and can be latent or intermittent. Parallel short: nearly zero resistance in one branch pulls all the current through it, so the fuse opens almost at once. There is no time for voltage or current checks, so use an ohmmeter, disconnecting one end of the suspected resistor.",
    "Series-parallel: an open in the series portion stops everything; an open in the parallel portion lets the rest work, but the total resistance rises and the current falls so the lamp dims; an open in the lamp’s own branch means that lamp is out while the circuit still functions."
   ],
   "facts": [
    "Series open: voltmeter across the open part reads full supply",
    "Ohmmeter test: power off, component isolated",
    "Short in a parallel circuit blows the fuse",
    "Open in the series part stops all current"
   ]
  }
 ],
 "questions": [
  {
   "id": "m3a.0",
   "s": "m3a",
   "q": "Why can AC be sent over long distances more economically than DC?",
   "a": "Transformers can step its voltage up or down",
   "w": [
    "It has no resistance",
    "It needs no return wire"
   ],
   "why": "The voltage can be changed by transformers, which cuts the loss over distance.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3a.1",
   "s": "m3a",
   "q": "Which is an advantage of AC motors on aircraft?",
   "a": "Most need no brushes, so less maintenance",
   "w": [
    "They store energy",
    "They always run faster"
   ],
   "why": "No brushes means less maintenance than DC motors.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3a.2",
   "s": "m3a",
   "q": "What changes 24 V DC into 400-cycle AC?",
   "a": "An inverter",
   "w": [
    "A rectifier",
    "A transformer"
   ],
   "why": "Inverters change DC to AC.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3a.3",
   "s": "m3a",
   "q": "Unless otherwise stated, AC voltage and current values are…",
   "a": "Effective values",
   "w": [
    "Peak values",
    "Instantaneous values"
   ],
   "why": "Ratings and meter readings are effective values.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3a.4",
   "s": "m3a",
   "q": "Why do circuit breakers behave better on AC at altitude?",
   "a": "DC arcing is so severe that DC breakers need frequent replacement",
   "w": [
    "AC carries no current",
    "AC breakers are larger"
   ],
   "why": "Arcing is much worse on DC.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3b.0",
   "s": "m3b",
   "q": "Period and frequency are…",
   "a": "Inversely proportional",
   "w": [
    "Directly proportional",
    "Unrelated"
   ],
   "why": "f = 1/T.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3b.1",
   "s": "m3b",
   "q": "A 400 Hz supply has a period of…",
   "a": "2.5 ms",
   "w": [
    "25 ms",
    "0.4 s"
   ],
   "why": "T = 1/400 = 2.5 ms.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3b.2",
   "s": "m3b",
   "q": "One cycle of a sine wave is…",
   "a": "360°",
   "w": [
    "180°",
    "90°"
   ],
   "why": "A complete cycle is 360°.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3b.3",
   "s": "m3b",
   "q": "How many alternations are in one complete cycle?",
   "a": "Two",
   "w": [
    "One",
    "Four"
   ],
   "why": "One positive and one negative.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3b.4",
   "s": "m3b",
   "q": "Cycles per revolution of a generator equal the number of…",
   "a": "Pairs of poles",
   "w": [
    "Brushes",
    "Slip rings"
   ],
   "why": "Each pair of poles gives one cycle.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3b.5",
   "s": "m3b",
   "q": "Four pole pairs turning at 50 revolutions per second give…",
   "a": "200 Hz",
   "w": [
    "12.5 Hz",
    "54 Hz"
   ],
   "why": "4 × 50 = 200 cycles per second.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3c.0",
   "s": "m3c",
   "q": "Two waves reaching maxima and minima at the same time and direction are…",
   "a": "In phase",
   "w": [
    "Out of phase",
    "Leading"
   ],
   "why": "That is the definition of in phase.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3c.1",
   "s": "m3c",
   "q": "The wave that reaches its maximum first is said to…",
   "a": "Lead",
   "w": [
    "Lag",
    "Cancel"
   ],
   "why": "The other one lags.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3c.2",
   "s": "m3c",
   "q": "Two waves 360° apart are…",
   "a": "In phase",
   "w": [
    "Out of phase",
    "Opposite"
   ],
   "why": "A full cycle brings them back together.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3c.3",
   "s": "m3c",
   "q": "Two waves 180° apart are…",
   "a": "Out of phase",
   "w": [
    "In phase",
    "Leading by 360°"
   ],
   "why": "They peak together but in opposite directions.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3c.4",
   "s": "m3c",
   "q": "A phase relationship can exist between…",
   "a": "Any two sine waves, including a current and a voltage",
   "w": [
    "Only two voltages",
    "Only two currents"
   ],
   "why": "The notes allow any two sine waves.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3c.5",
   "s": "m3c",
   "q": "Phase difference is normally given in…",
   "a": "Degrees",
   "w": [
    "Hertz",
    "Volts"
   ],
   "why": "An angle.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3d.0",
   "s": "m3d",
   "q": "RMS equals what fraction of peak?",
   "a": "0.707",
   "w": [
    "1.41",
    "0.5"
   ],
   "why": "Effective = 0.707 × peak.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3d.1",
   "s": "m3d",
   "q": "A 110 V AC supply peaks at about…",
   "a": "155 V",
   "w": [
    "78 V",
    "220 V"
   ],
   "why": "110 × 1.41 ≈ 155 V.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3d.2",
   "s": "m3d",
   "q": "A wave measures 40 V peak-to-peak. Its peak is…",
   "a": "20 V",
   "w": [
    "80 V",
    "40 V"
   ],
   "why": "Divide peak-to-peak by two.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3d.3",
   "s": "m3d",
   "q": "The maximum positive value occurs at…",
   "a": "90°",
   "w": [
    "180°",
    "270°"
   ],
   "why": "270° is the negative maximum.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3d.4",
   "s": "m3d",
   "q": "Most AC meters display…",
   "a": "The effective value",
   "w": [
    "The peak value",
    "The instantaneous value"
   ],
   "why": "They are calibrated to RMS.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3d.5",
   "s": "m3d",
   "q": "The effective value of AC is the value that…",
   "a": "Produces the same heating as the same DC",
   "w": [
    "Is the largest value",
    "Is the average of half a cycle"
   ],
   "why": "Equal heat in a resistor.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3d.6",
   "s": "m3d",
   "q": "The instantaneous value at 180° is…",
   "a": "Zero",
   "w": [
    "Maximum",
    "Minimum"
   ],
   "why": "It is crossing zero.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3e.0",
   "s": "m3e",
   "q": "A perfect square wave contains…",
   "a": "Odd harmonics only",
   "w": [
    "Even harmonics only",
    "Both odd and even"
   ],
   "why": "No even harmonics.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3e.1",
   "s": "m3e",
   "q": "A perfect sawtooth wave contains…",
   "a": "Odd and even harmonics",
   "w": [
    "Odd harmonics only",
    "No harmonics"
   ],
   "why": "Both kinds.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3e.2",
   "s": "m3e",
   "q": "The lowest-frequency sine wave in a complex wave is the…",
   "a": "Fundamental",
   "w": [
    "Harmonic",
    "Carrier"
   ],
   "why": "Harmonics are multiples of it.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3e.3",
   "s": "m3e",
   "q": "The sides of a square test wave slope when the amplifier…",
   "a": "Responds poorly to high frequencies",
   "w": [
    "Responds poorly to low frequencies",
    "Is perfect"
   ],
   "why": "High frequencies make the sharp edges.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3e.4",
   "s": "m3e",
   "q": "The flat parts of a square test wave curve when the amplifier…",
   "a": "Responds poorly to low frequencies",
   "w": [
    "Responds poorly to high frequencies",
    "Has too much gain"
   ],
   "why": "Low frequencies hold the flat tops.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3e.5",
   "s": "m3e",
   "q": "Limiting the number of harmonics in a square wave causes…",
   "a": "Sloping sides",
   "w": [
    "Higher peaks",
    "Even harmonics"
   ],
   "why": "Fewer harmonics rounds the edges.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3e.6",
   "s": "m3e",
   "q": "Who showed that periodic waves are built from sine waves?",
   "a": "Fourier",
   "w": [
    "Faraday",
    "Lenz"
   ],
   "why": "The notes credit Fourier.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3f.0",
   "s": "m3f",
   "q": "R = 3 Ω and X = 4 Ω in series. Z = ?",
   "a": "5 Ω",
   "w": [
    "7 Ω",
    "12 Ω"
   ],
   "why": "√(9 + 16) = 5.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3f.1",
   "s": "m3f",
   "q": "In a purely resistive AC circuit, impedance equals…",
   "a": "The resistance",
   "w": [
    "Zero",
    "Infinity"
   ],
   "why": "Z = R.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3f.2",
   "s": "m3f",
   "q": "Z = 10 Ω across 100 V. The current is…",
   "a": "10 A",
   "w": [
    "1000 A",
    "0.1 A"
   ],
   "why": "I = E/Z.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3f.3",
   "s": "m3f",
   "q": "Resistance and reactance are combined using…",
   "a": "The Pythagorean theorem",
   "w": [
    "Direct addition",
    "Subtraction only"
   ],
   "why": "They act at right angles.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3f.4",
   "s": "m3f",
   "q": "The unit of impedance is the…",
   "a": "Ohm",
   "w": [
    "Henry",
    "Farad"
   ],
   "why": "Total opposition, in ohms.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3f.5",
   "s": "m3f",
   "q": "Why can’t R and X be added directly?",
   "a": "They act at right angles to each other",
   "w": [
    "They are in different units",
    "Reactance is negative"
   ],
   "why": "Their effects are 90° apart.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3g.0",
   "s": "m3g",
   "q": "R = 4 Ω, XL = 10 Ω, XC = 7 Ω in series. Z = ?",
   "a": "5 Ω",
   "w": [
    "21 Ω",
    "7 Ω"
   ],
   "why": "√(4² + 3²) = 5.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3g.1",
   "s": "m3g",
   "q": "In a series R-C circuit the current…",
   "a": "Leads the voltage",
   "w": [
    "Lags the voltage",
    "Is in phase"
   ],
   "why": "Capacitive circuits have leading current.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3g.2",
   "s": "m3g",
   "q": "In a series R-L circuit the current…",
   "a": "Lags the voltage",
   "w": [
    "Leads the voltage",
    "Is in phase"
   ],
   "why": "Inductive circuits have lagging current.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3g.3",
   "s": "m3g",
   "q": "ER = 6 V and EC = 8 V in series. The applied voltage is…",
   "a": "10 V",
   "w": [
    "14 V",
    "2 V"
   ],
   "why": "√(36 + 64) = 10.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3g.4",
   "s": "m3g",
   "q": "If XL is bigger than XC in a series circuit…",
   "a": "The voltage leads the current",
   "w": [
    "The current leads the voltage",
    "They are in phase"
   ],
   "why": "Net reactance is inductive.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3g.5",
   "s": "m3g",
   "q": "R = 6 Ω and XL = 8 Ω in series. Z = ?",
   "a": "10 Ω",
   "w": [
    "14 Ω",
    "2 Ω"
   ],
   "why": "√(36 + 64).",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3g.6",
   "s": "m3g",
   "q": "Why does the sum of series voltage drops not equal the source voltage?",
   "a": "The drops are out of phase and add as vectors",
   "w": [
    "Meters read wrongly",
    "Capacitors store voltage"
   ],
   "why": "Vector addition is needed.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3h.0",
   "s": "m3h",
   "q": "IR = 3 A and IL = 4 A in parallel. Total current?",
   "a": "5 A",
   "w": [
    "7 A",
    "1 A"
   ],
   "why": "√(9 + 16) = 5.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3h.1",
   "s": "m3h",
   "q": "In a parallel circuit the voltage across each branch is…",
   "a": "The same",
   "w": [
    "Divided",
    "Zero"
   ],
   "why": "That is the definition of parallel.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3h.2",
   "s": "m3h",
   "q": "IR = 3 A, IL = 7 A, IC = 3 A. IT = ?",
   "a": "5 A",
   "w": [
    "13 A",
    "7 A"
   ],
   "why": "√(9 + (7−3)²) = 5.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3h.3",
   "s": "m3h",
   "q": "The total current in a parallel R-L circuit…",
   "a": "Lags the applied voltage",
   "w": [
    "Leads the applied voltage",
    "Is in phase"
   ],
   "why": "The inductive branch lags.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3h.4",
   "s": "m3h",
   "q": "The total current in a parallel R-C circuit…",
   "a": "Leads the applied voltage",
   "w": [
    "Lags the applied voltage",
    "Is in phase"
   ],
   "why": "The capacitive branch leads.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3h.5",
   "s": "m3h",
   "q": "Before finding XC, microfarads must be converted to…",
   "a": "Farads",
   "w": [
    "Henries",
    "Hertz"
   ],
   "why": "Use SI units.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3h.6",
   "s": "m3h",
   "q": "Branch current IR is…",
   "a": "In phase with the voltage",
   "w": [
    "90° behind it",
    "90° ahead of it"
   ],
   "why": "A resistor’s current follows its voltage.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3i.0",
   "s": "m3i",
   "q": "50 V, 5 A, 8 Ω. True power?",
   "a": "200 W",
   "w": [
    "250 W",
    "40 W"
   ],
   "why": "I²R = 25 × 8.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3i.1",
   "s": "m3i",
   "q": "Apparent power in that circuit?",
   "a": "250 VA",
   "w": [
    "200 VA",
    "1250 VA"
   ],
   "why": "S = 50 × 5.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3i.2",
   "s": "m3i",
   "q": "The power factor of that circuit is…",
   "a": "0.8",
   "w": [
    "1.25",
    "0.2"
   ],
   "why": "200/250.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3i.3",
   "s": "m3i",
   "q": "A purely inductive circuit has a power factor of…",
   "a": "0",
   "w": [
    "1",
    "0.5"
   ],
   "why": "Phase shift of 90°.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3i.4",
   "s": "m3i",
   "q": "A purely resistive circuit has a power factor of…",
   "a": "1",
   "w": [
    "0",
    "0.7"
   ],
   "why": "No phase shift.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3i.5",
   "s": "m3i",
   "q": "Apparent power is measured in…",
   "a": "Volt-amperes",
   "w": [
    "Watts",
    "Henries"
   ],
   "why": "VA.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3i.6",
   "s": "m3i",
   "q": "A low power factor is undesirable because it…",
   "a": "Overloads the supply and wastes efficiency",
   "w": [
    "Raises true power",
    "Lowers current"
   ],
   "why": "Excess load for little work.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3i.7",
   "s": "m3i",
   "q": "A wattmeter indicates…",
   "a": "True power",
   "w": [
    "Apparent power",
    "Power factor"
   ],
   "why": "The working power.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3j.0",
   "s": "m3j",
   "q": "At series resonance the impedance equals…",
   "a": "R",
   "w": [
    "Zero",
    "XL + XC"
   ],
   "why": "The reactances cancel.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3j.1",
   "s": "m3j",
   "q": "Current in a series circuit at resonance is…",
   "a": "At its maximum",
   "w": [
    "At its minimum",
    "Zero"
   ],
   "why": "Z is smallest.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3j.2",
   "s": "m3j",
   "q": "L = 0.1 H and C = 10 µF resonate at about…",
   "a": "159 Hz",
   "w": [
    "60 Hz",
    "1 kHz"
   ],
   "why": "1/(2π√(0.1 × 0.00001)).",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3j.3",
   "s": "m3j",
   "q": "A parallel L-C circuit at resonance has…",
   "a": "Very high impedance",
   "w": [
    "Zero impedance",
    "Impedance equal to XL"
   ],
   "why": "Little line current.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3j.4",
   "s": "m3j",
   "q": "A series resonant circuit is also called…",
   "a": "An acceptor circuit",
   "w": [
    "A rejector circuit",
    "A filter bank"
   ],
   "why": "It accepts current easily.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3j.5",
   "s": "m3j",
   "q": "The power factor at series resonance is…",
   "a": "Unity",
   "w": [
    "Zero",
    "0.5"
   ],
   "why": "Current and voltage in phase.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3j.6",
   "s": "m3j",
   "q": "At resonance the reactances are…",
   "a": "Equal and opposite",
   "w": [
    "Both zero",
    "Both double"
   ],
   "why": "They cancel.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3j.7",
   "s": "m3j",
   "q": "VL in a series resonant circuit can be…",
   "a": "Many times the supply voltage",
   "w": [
    "Zero",
    "Equal to R"
   ],
   "why": "Equal to VC and often large.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3k.0",
   "s": "m3k",
   "q": "XL = 100 Ω and R = 5 Ω at resonance. Q = ?",
   "a": "20",
   "w": [
    "500",
    "0.05"
   ],
   "why": "Q = X/R.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3k.1",
   "s": "m3k",
   "q": "A higher Q gives a…",
   "a": "Narrower bandwidth",
   "w": [
    "Wider bandwidth",
    "No change"
   ],
   "why": "Sharper tuning.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3k.2",
   "s": "m3k",
   "q": "Q = 20 and a 10 V supply. VL = ?",
   "a": "200 V",
   "w": [
    "10 V",
    "0.5 V"
   ],
   "why": "VL = Q × supply.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3k.3",
   "s": "m3k",
   "q": "Bandwidth is measured between the…",
   "a": "0.707 current points",
   "w": [
    "Zero points",
    "Peak points"
   ],
   "why": "Half-power points.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3k.4",
   "s": "m3k",
   "q": "The 0.707 current points correspond to…",
   "a": "Half power",
   "w": [
    "Full power",
    "Zero power"
   ],
   "why": "0.707² = 0.5.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3k.5",
   "s": "m3k",
   "q": "A common use of a tank circuit is…",
   "a": "Tuning radio transmitters and receivers",
   "w": [
    "Rectifying AC",
    "Measuring insulation"
   ],
   "why": "It resonates at one frequency.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3k.6",
   "s": "m3k",
   "q": "Q is the ratio of…",
   "a": "Power stored to power dissipated",
   "w": [
    "Voltage to current",
    "Real to apparent power"
   ],
   "why": "Reactance to resistance.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3l.0",
   "s": "m3l",
   "q": "A series inductor offers low reactance to…",
   "a": "Low frequencies",
   "w": [
    "High frequencies",
    "All frequencies"
   ],
   "why": "XL = 2πfL.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3l.1",
   "s": "m3l",
   "q": "A low-pass filter passes…",
   "a": "Frequencies below the cut-off",
   "w": [
    "Frequencies above the cut-off",
    "Only one frequency"
   ],
   "why": "It blocks above cut-off.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3l.2",
   "s": "m3l",
   "q": "In a high-pass filter the series capacitor passes…",
   "a": "High frequencies",
   "w": [
    "Low frequencies",
    "DC"
   ],
   "why": "XC is low at high frequency.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3l.3",
   "s": "m3l",
   "q": "A band-stop filter…",
   "a": "Blocks a band and passes frequencies outside it",
   "w": [
    "Passes only a band",
    "Passes everything"
   ],
   "why": "The opposite of band-pass.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3l.4",
   "s": "m3l",
   "q": "Cascading filter sections makes the cut-off…",
   "a": "Sharper",
   "w": [
    "Slower",
    "Lower"
   ],
   "why": "Better attenuation.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3l.5",
   "s": "m3l",
   "q": "Capacitive reactance varies with frequency…",
   "a": "Inversely",
   "w": [
    "Directly",
    "Not at all"
   ],
   "why": "XC = 1/(2πfC).",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3l.6",
   "s": "m3l",
   "q": "A band-pass filter…",
   "a": "Passes a limited band only",
   "w": [
    "Blocks one band only",
    "Passes DC only"
   ],
   "why": "It blocks above and below.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3m.0",
   "s": "m3m",
   "q": "Passive filters use no…",
   "a": "Amplifying elements",
   "w": [
    "Resistors",
    "Capacitors"
   ],
   "why": "Only R, L and C.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3m.1",
   "s": "m3m",
   "q": "Which type needs a power supply?",
   "a": "Active",
   "w": [
    "Passive",
    "Neither"
   ],
   "why": "Op-amps need power.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3m.2",
   "s": "m3m",
   "q": "Active filters avoid the use of…",
   "a": "Inductors",
   "w": [
    "Resistors",
    "Capacitors"
   ],
   "why": "They use R and C with op-amps.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3m.3",
   "s": "m3m",
   "q": "Why can passive filters work at very high frequencies?",
   "a": "They are not limited by op-amp bandwidth",
   "w": [
    "They have gain",
    "They use batteries"
   ],
   "why": "No active parts to limit them.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3m.4",
   "s": "m3m",
   "q": "A passive filter cannot provide…",
   "a": "Signal gain",
   "w": [
    "Attenuation",
    "Filtering"
   ],
   "why": "It has no amplifier.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3m.5",
   "s": "m3m",
   "q": "A Sallen-Key filter is a…",
   "a": "Active low-pass filter",
   "w": [
    "Passive high-pass filter",
    "Band-stop transformer"
   ],
   "why": "Op-amp based.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3m.6",
   "s": "m3m",
   "q": "High-frequency performance of an active filter is limited by…",
   "a": "The gain-bandwidth product of the amplifier",
   "w": [
    "Its inductors",
    "Its battery"
   ],
   "why": "Amplifier limit.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3n.0",
   "s": "m3n",
   "q": "The angle between three-phase voltages is…",
   "a": "120°",
   "w": [
    "90°",
    "60°"
   ],
   "why": "360°/3.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3n.1",
   "s": "m3n",
   "q": "Phases a, b and c are colour-coded…",
   "a": "Red, yellow, blue",
   "w": [
    "Red, green, white",
    "Black, red, green"
   ],
   "why": "From the notes.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3n.2",
   "s": "m3n",
   "q": "Three-phase loops in the basic generator are spaced…",
   "a": "120° apart",
   "w": [
    "180° apart",
    "90° apart"
   ],
   "why": "Equal spacing.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3n.3",
   "s": "m3n",
   "q": "The three phases have…",
   "a": "The same frequency",
   "w": [
    "Different frequencies",
    "Frequencies 120 apart"
   ],
   "why": "Same frequency and period.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3n.4",
   "s": "m3n",
   "q": "In a practical generator the single loops are replaced by…",
   "a": "Windings",
   "w": [
    "Magnets",
    "Capacitors"
   ],
   "why": "Coils of wire.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3n.5",
   "s": "m3n",
   "q": "A basic three-phase system uses how many wires?",
   "a": "Three",
   "w": [
    "Two",
    "Six"
   ],
   "why": "Three sources, three wires.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3o.0",
   "s": "m3o",
   "q": "In a delta connection the line current is…",
   "a": "√3 times the phase current",
   "w": [
    "Equal to the phase current",
    "Half the phase current"
   ],
   "why": "IL = √3 Ip.",
   "src": "exam",
   "t": "mcq"
  },
  {
   "id": "m3o.1",
   "s": "m3o",
   "q": "A delta-connected system needs how many conductors?",
   "a": "Three",
   "w": [
    "Four",
    "Two"
   ],
   "why": "Three terminals.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3o.2",
   "s": "m3o",
   "q": "In a balanced star system the neutral current is…",
   "a": "Zero",
   "w": [
    "Maximum",
    "Equal to line current"
   ],
   "why": "The phase currents sum to zero.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3o.3",
   "s": "m3o",
   "q": "In delta the line voltage equals…",
   "a": "The phase voltage",
   "w": [
    "√3 times the phase voltage",
    "Half the phase voltage"
   ],
   "why": "Winding voltages are line voltages.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3o.4",
   "s": "m3o",
   "q": "A star system has a 400 V line voltage. The phase voltage is about…",
   "a": "231 V",
   "w": [
    "693 V",
    "400 V"
   ],
   "why": "400 ÷ 1.732.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3o.5",
   "s": "m3o",
   "q": "In star the line voltage leads the phase voltage by…",
   "a": "30°",
   "w": [
    "90°",
    "120°"
   ],
   "why": "Per the notes.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3o.6",
   "s": "m3o",
   "q": "Delta line currents are found by applying Kirchhoff’s…",
   "a": "Current law",
   "w": [
    "Voltage law",
    "Ohm’s law"
   ],
   "why": "Currents at a junction.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3p.0",
   "s": "m3p",
   "q": "110 V line, 12 A line, PF 0.8. Total power?",
   "a": "About 1.83 kW",
   "w": [
    "About 1.06 kW",
    "About 3.17 kW"
   ],
   "why": "√3 × 110 × 12 × 0.8.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3p.1",
   "s": "m3p",
   "q": "Delta line current 6 A. Phase current?",
   "a": "About 3.46 A",
   "w": [
    "About 10.4 A",
    "6 A"
   ],
   "why": "6 ÷ √3.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3p.2",
   "s": "m3p",
   "q": "In an unbalanced three-phase system total power is…",
   "a": "The sum of the phase powers",
   "w": [
    "3 × one phase",
    "Zero"
   ],
   "why": "Add each phase.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3p.3",
   "s": "m3p",
   "q": "The line formula for three-phase power uses…",
   "a": "√3 × VL × IL × cosφ",
   "w": [
    "VL × IL",
    "3 × VL × IL"
   ],
   "why": "Applies to star and delta.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3p.4",
   "s": "m3p",
   "q": "In the power formula cosφ is the…",
   "a": "Power factor",
   "w": [
    "Frequency",
    "Efficiency"
   ],
   "why": "Cosine of the phase angle.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3p.5",
   "s": "m3p",
   "q": "In a balanced system per-phase power is…",
   "a": "Vp × Ip × cosφ",
   "w": [
    "Vp ÷ Ip",
    "Ip² only"
   ],
   "why": "Multiply by three for the total.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3q.0",
   "s": "m3q",
   "q": "A transformer’s secondary voltage is induced by…",
   "a": "A changing magnetic field from the primary",
   "w": [
    "A direct connection",
    "Static charge"
   ],
   "why": "Mutual induction.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3q.1",
   "s": "m3q",
   "q": "The core is made of laminations so that…",
   "a": "It has low reluctance and little flux leaks",
   "w": [
    "It is cheaper",
    "It conducts current"
   ],
   "why": "Better flux linkage.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3q.2",
   "s": "m3q",
   "q": "A shell-type core has how many limbs?",
   "a": "Three",
   "w": [
    "One",
    "Two"
   ],
   "why": "T and U laminations.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3q.3",
   "s": "m3q",
   "q": "Shell type is more suitable for…",
   "a": "Large currents",
   "w": [
    "Tiny signals",
    "DC"
   ],
   "why": "Two magnetic paths.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3q.4",
   "s": "m3q",
   "q": "In a single-phase shell type, both windings are on…",
   "a": "The centre limb",
   "w": [
    "The outer limbs",
    "Separate cores"
   ],
   "why": "Per the notes.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3q.5",
   "s": "m3q",
   "q": "In a core type, the core forms…",
   "a": "A single circular magnetic circuit",
   "w": [
    "Two paths",
    "No circuit"
   ],
   "why": "U + I or L laminations.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3r.0",
   "s": "m3r",
   "q": "The dots on a transformer symbol show…",
   "a": "Which terminals are in phase",
   "w": [
    "The number of turns",
    "The core material"
   ],
   "why": "They mark phase relationship.",
   "src": "exam",
   "t": "mcq"
  },
  {
   "id": "m3r.1",
   "s": "m3r",
   "q": "Three lines between the windings mean…",
   "a": "A laminated iron core",
   "w": [
    "An air core",
    "A ferrite core"
   ],
   "why": "Used at low frequency.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3r.2",
   "s": "m3r",
   "q": "Dashed lines between the windings mean…",
   "a": "A ferrite core",
   "w": [
    "A laminated core",
    "An air core"
   ],
   "why": "Medium to high frequencies.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3r.3",
   "s": "m3r",
   "q": "No lines between the windings means…",
   "a": "An air core",
   "w": [
    "An iron core",
    "A shorted winding"
   ],
   "why": "VHF and above.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3r.4",
   "s": "m3r",
   "q": "A laminated iron core transformer is used at…",
   "a": "Low frequencies",
   "w": [
    "VHF",
    "Microwave"
   ],
   "why": "Such as AC power systems.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3r.5",
   "s": "m3r",
   "q": "The core material is chosen mainly according to…",
   "a": "The supply frequency",
   "w": [
    "The colour",
    "The weight"
   ],
   "why": "Frequency decides core type.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3s.0",
   "s": "m3s",
   "q": "N1 = 500, N2 = 50, E1 = 230 V. E2 = ?",
   "a": "23 V",
   "w": [
    "2300 V",
    "115 V"
   ],
   "why": "230 × 50/500.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3s.1",
   "s": "m3s",
   "q": "More turns on the secondary than the primary gives…",
   "a": "Step up",
   "w": [
    "Step down",
    "No change"
   ],
   "why": "E2 > E1.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3s.2",
   "s": "m3s",
   "q": "A transformer that steps voltage up…",
   "a": "Steps current down",
   "w": [
    "Steps current up",
    "Leaves current unchanged"
   ],
   "why": "Power is constant.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3s.3",
   "s": "m3s",
   "q": "Why is power transmitted at high voltage?",
   "a": "To reduce line loss",
   "w": [
    "To increase current",
    "To avoid transformers"
   ],
   "why": "Lower current, lower loss.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3s.4",
   "s": "m3s",
   "q": "Can the secondary have more power than the primary?",
   "a": "No",
   "w": [
    "Yes",
    "Only at high frequency"
   ],
   "why": "A transformer adds no energy.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3s.5",
   "s": "m3s",
   "q": "The voltage ratio of a transformer equals…",
   "a": "The turns ratio",
   "w": [
    "The current ratio",
    "The frequency ratio"
   ],
   "why": "E1/E2 = N1/N2.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3t.0",
   "s": "m3t",
   "q": "The three groups of transformer losses are…",
   "a": "Iron, copper and flux leakage",
   "w": [
    "Iron, mica and air",
    "Hysteresis only"
   ],
   "why": "Per the notes.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3t.1",
   "s": "m3t",
   "q": "Eddy current loss is reduced by…",
   "a": "Laminating the core",
   "w": [
    "Using a bigger load",
    "Raising the frequency"
   ],
   "why": "Prevents small currents joining into large ones.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3t.2",
   "s": "m3t",
   "q": "Eddy current loss is proportional to…",
   "a": "The square of the supply frequency",
   "w": [
    "The frequency",
    "The core length"
   ],
   "why": "Per the notes.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3t.3",
   "s": "m3t",
   "q": "Copper losses are…",
   "a": "I²R losses in the windings",
   "w": [
    "Hysteresis in the core",
    "Flux leakage"
   ],
   "why": "Independent of frequency.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3t.4",
   "s": "m3t",
   "q": "Hysteresis loss is reduced by a core material with…",
   "a": "A narrow hysteresis loop",
   "w": [
    "A wide loop",
    "High remanence"
   ],
   "why": "Examples: stalloy, permalloy, mumetal.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3t.5",
   "s": "m3t",
   "q": "A transformer’s efficiency is typically about…",
   "a": "98%",
   "w": [
    "60%",
    "80%"
   ],
   "why": "Easily attained.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3u.0",
   "s": "m3u",
   "q": "The magnetising current lags the applied voltage by…",
   "a": "90°",
   "w": [
    "0°",
    "180°"
   ],
   "why": "The primary is highly inductive.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3u.1",
   "s": "m3u",
   "q": "The loss current is…",
   "a": "In phase with the applied voltage",
   "w": [
    "90° behind it",
    "180° from it"
   ],
   "why": "It is a resistive current.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3u.2",
   "s": "m3u",
   "q": "At no load the secondary voltage is…",
   "a": "180° out of phase with the primary voltage",
   "w": [
    "In phase with the primary",
    "90° ahead"
   ],
   "why": "Per the notes.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3u.3",
   "s": "m3u",
   "q": "Running below rated frequency makes the primary current…",
   "a": "Larger",
   "w": [
    "Smaller",
    "Zero"
   ],
   "why": "Reactance falls.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3u.4",
   "s": "m3u",
   "q": "Under load the primary current increases because…",
   "a": "The secondary flux opposes the primary flux",
   "w": [
    "The core saturates",
    "The frequency rises"
   ],
   "why": "The load component appears.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3u.5",
   "s": "m3u",
   "q": "Under load the primary ampere-turns…",
   "a": "Equal the secondary ampere-turns",
   "w": [
    "Are zero",
    "Are double"
   ],
   "why": "Fluxes balance.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3v.0",
   "s": "m3v",
   "q": "A current transformer secondary must never be…",
   "a": "Left open while the system runs",
   "w": [
    "Connected to a meter",
    "Marked H1"
   ],
   "why": "Dangerous high voltage and overheating.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3v.1",
   "s": "m3v",
   "q": "The H1 side of a current transformer faces…",
   "a": "The generator",
   "w": [
    "The load",
    "The ground"
   ],
   "why": "For proper polarity.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3v.2",
   "s": "m3v",
   "q": "An unused current transformer should have its secondary…",
   "a": "Connected with a jumper",
   "w": [
    "Left open",
    "Earthed through a fuse"
   ],
   "why": "To avoid high voltages.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3v.3",
   "s": "m3v",
   "q": "An autotransformer has…",
   "a": "One winding with taps",
   "w": [
    "Two separate windings",
    "No winding"
   ],
   "why": "Part of it does double duty.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3v.4",
   "s": "m3v",
   "q": "A disadvantage of an autotransformer is…",
   "a": "No electrical isolation",
   "w": [
    "Larger size",
    "Higher cost"
   ],
   "why": "Primary and secondary share the winding.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3v.5",
   "s": "m3v",
   "q": "Instrument transformers are used to…",
   "a": "Step down voltage and current for meters and relays",
   "w": [
    "Raise voltage",
    "Store energy"
   ],
   "why": "Measuring instruments are low rating.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m3v.6",
   "s": "m3v",
   "q": "A voltage transformer has fewer turns on the…",
   "a": "Secondary",
   "w": [
    "Primary",
    "Core"
   ],
   "why": "It steps the voltage down.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m4a.0",
   "s": "m4a",
   "q": "The pointer of a d’Arsonval movement deflects in proportion to the…",
   "a": "Current through the coil",
   "w": [
    "Voltage only",
    "Frequency"
   ],
   "why": "Stronger coil field, more rotation.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m4a.1",
   "s": "m4a",
   "q": "A 1 mA sensitivity movement needs how much current for half-scale?",
   "a": "0.5 mA",
   "w": [
    "1 mA",
    "2 mA"
   ],
   "why": "Deflection is proportional.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m4a.2",
   "s": "m4a",
   "q": "A shunt resistor is connected…",
   "a": "In parallel with the movement",
   "w": [
    "In series with the movement",
    "Across the battery only"
   ],
   "why": "It bypasses the excess current.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m4a.3",
   "s": "m4a",
   "q": "To read 10 mA with a 1 mA movement, the shunt carries…",
   "a": "9 mA",
   "w": [
    "1 mA",
    "10 mA"
   ],
   "why": "The movement carries 1 mA.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m4a.4",
   "s": "m4a",
   "q": "Which meter has its own power source?",
   "a": "The ohmmeter",
   "w": [
    "The ammeter",
    "The voltmeter"
   ],
   "why": "It is self-excited.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m4a.5",
   "s": "m4a",
   "q": "The difference between an ammeter and a voltmeter is mainly…",
   "a": "How they are connected in the circuit",
   "w": [
    "The magnet used",
    "The pointer"
   ],
   "why": "Both are current-measuring instruments.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m4b.0",
   "s": "m4b",
   "q": "An ammeter is connected…",
   "a": "In series",
   "w": [
    "In parallel",
    "Across the supply"
   ],
   "why": "Current must flow through it.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m4b.1",
   "s": "m4b",
   "q": "Why must an ammeter never be connected across a battery?",
   "a": "Its resistance is so low a very high current flows",
   "w": [
    "It would read zero",
    "It would charge the battery"
   ],
   "why": "Damage to the meter.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m4b.2",
   "s": "m4b",
   "q": "If unsure of the current, start on…",
   "a": "The highest range",
   "w": [
    "The lowest range",
    "Any range"
   ],
   "why": "Work downward.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m4b.3",
   "s": "m4b",
   "q": "Readings are the most accurate at about…",
   "a": "Half-scale deflection",
   "w": [
    "Full-scale deflection",
    "Zero"
   ],
   "why": "Notes: about half-scale.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m4b.4",
   "s": "m4b",
   "q": "On a 100 mA range using a 1 mA movement, the shunt carries…",
   "a": "99 mA",
   "w": [
    "1 mA",
    "100 mA"
   ],
   "why": "The coil carries 1 mA.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m4b.5",
   "s": "m4b",
   "q": "Reversed polarity on an ammeter causes…",
   "a": "Reversed deflection and possible needle damage",
   "w": [
    "A higher reading",
    "No effect"
   ],
   "why": "Observe polarity markings.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m4c.0",
   "s": "m4c",
   "q": "A voltmeter is connected…",
   "a": "In parallel with the circuit",
   "w": [
    "In series with the circuit",
    "In place of a fuse"
   ],
   "why": "It measures across components.",
   "src": "exam",
   "t": "mcq"
  },
  {
   "id": "m4c.1",
   "s": "m4c",
   "q": "The series resistor in a voltmeter is called the…",
   "a": "Multiplier",
   "w": [
    "Shunt",
    "Rheostat"
   ],
   "why": "Drops the excess voltage.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m4c.2",
   "s": "m4c",
   "q": "Voltmeter sensitivity is expressed in…",
   "a": "Ohms per volt",
   "w": [
    "Volts per ohm",
    "Amps per volt"
   ],
   "why": "Ω/V.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m4c.3",
   "s": "m4c",
   "q": "A 50 µA movement gives a sensitivity of…",
   "a": "20 kΩ per volt",
   "w": [
    "50 kΩ per volt",
    "1 kΩ per volt"
   ],
   "why": "1 V / 50 µA = 20 kΩ.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m4c.4",
   "s": "m4c",
   "q": "Why use a high-resistance voltmeter?",
   "a": "A low-resistance one shunts current and changes the reading",
   "w": [
    "It reads faster",
    "It uses less battery"
   ],
   "why": "Loading effect.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m4c.5",
   "s": "m4c",
   "q": "Total resistance on a 10 V range at 20 kΩ/V is…",
   "a": "200 kΩ",
   "w": [
    "20 kΩ",
    "2 kΩ"
   ],
   "why": "Sensitivity × full-scale volts.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m4c.6",
   "s": "m4c",
   "q": "If you are unsure of the voltage, first read on…",
   "a": "The highest range",
   "w": [
    "The lowest range",
    "The ohms range"
   ],
   "why": "Move down progressively.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m4d.0",
   "s": "m4d",
   "q": "With the ohmmeter leads open, the reading is…",
   "a": "Infinity",
   "w": [
    "Zero",
    "Half scale"
   ],
   "why": "No current flows.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m4d.1",
   "s": "m4d",
   "q": "With the leads shorted you adjust the meter to read…",
   "a": "Zero ohms",
   "w": [
    "Infinity",
    "Centre scale"
   ],
   "why": "Zero adjust.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m4d.2",
   "s": "m4d",
   "q": "The zero-adjust control compensates for…",
   "a": "Battery voltage changes with age",
   "w": [
    "Resistor tolerance",
    "Lead length"
   ],
   "why": "Weak battery.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m4d.3",
   "s": "m4d",
   "q": "A pointer at 20 on the R×100 range means…",
   "a": "2 kΩ",
   "w": [
    "20 Ω",
    "200 kΩ"
   ],
   "why": "20 × 100.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m4d.4",
   "s": "m4d",
   "q": "Before measuring a resistor in a circuit with an ohmmeter you should…",
   "a": "Disconnect it and remove power",
   "w": [
    "Leave it connected",
    "Raise the range"
   ],
   "why": "Avoid parallel paths.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m4d.5",
   "s": "m4d",
   "q": "A back-off ohmmeter scale means…",
   "a": "Resistance values decrease from left to right",
   "w": [
    "Values increase left to right",
    "The scale is linear"
   ],
   "why": "Zero is on the right.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m4d.6",
   "s": "m4d",
   "q": "The ohmmeter’s shunt resistance on each range equals…",
   "a": "The centre-scale reading",
   "w": [
    "The full-scale reading",
    "The battery resistance"
   ],
   "why": "Per the notes.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m4e.0",
   "s": "m4e",
   "q": "The main advantage of a megger over an ohmmeter is that it…",
   "a": "Tests with a high (breakdown) voltage",
   "w": [
    "Is cheaper",
    "Needs no leads"
   ],
   "why": "Insulation is stressed at a high potential.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m4e.1",
   "s": "m4e",
   "q": "A megger is used mainly to measure…",
   "a": "Insulation resistance",
   "w": [
    "Capacitance",
    "Frequency"
   ],
   "why": "Insulation testing.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m4e.2",
   "s": "m4e",
   "q": "With the megger terminals open, the pointer reads…",
   "a": "Infinity",
   "w": [
    "Zero",
    "Centre scale"
   ],
   "why": "Only coil B acts.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m4e.3",
   "s": "m4e",
   "q": "The megger movement has…",
   "a": "No restraining springs",
   "w": [
    "Strong springs",
    "One coil"
   ],
   "why": "The pointer floats when the generator is off.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m4e.4",
   "s": "m4e",
   "q": "The constant-pressure megger keeps its voltage steady using…",
   "a": "A centrifugal governor or slip clutch",
   "w": [
    "A battery",
    "A rectifier"
   ],
   "why": "Above slip speed.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m4e.5",
   "s": "m4e",
   "q": "Typical megger test voltages for low voltage equipment (below 600 V) are…",
   "a": "250, 500 or 1000 Vdc",
   "w": [
    "2500 or 5000 Vac",
    "12 or 24 V"
   ],
   "why": "High voltage uses 2500 or 5000 Vdc.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m4e.6",
   "s": "m4e",
   "q": "A megger reading is independent of the generator voltage because…",
   "a": "Both coils are affected in the same proportion",
   "w": [
    "There is a regulator",
    "It is constant"
   ],
   "why": "Per the notes.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m4f.0",
   "s": "m4f",
   "q": "A DC moving-coil meter connected to AC reads…",
   "a": "Zero",
   "w": [
    "The RMS value",
    "The peak value"
   ],
   "why": "It averages out to zero.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m4f.1",
   "s": "m4f",
   "q": "What is added to a moving-coil meter to measure AC?",
   "a": "A rectifier",
   "w": [
    "A shunt only",
    "A bigger magnet"
   ],
   "why": "Converts AC to DC.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m4f.2",
   "s": "m4f",
   "q": "The sensitivity on AC for a half-wave rectifier meter is…",
   "a": "0.45 of the DC sensitivity",
   "w": [
    "0.9 of it",
    "The same as DC"
   ],
   "why": "Per the notes.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m4f.3",
   "s": "m4f",
   "q": "For a full-wave rectifier meter the figure is…",
   "a": "0.9",
   "w": [
    "0.45",
    "1.41"
   ],
   "why": "Both half-cycles are used.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m4f.4",
   "s": "m4f",
   "q": "The rectifier-type movement responds to the…",
   "a": "Average value of the pulsating DC",
   "w": [
    "Peak value",
    "Frequency"
   ],
   "why": "The scale is calibrated to RMS.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m4f.5",
   "s": "m4f",
   "q": "Rectifier meters are preferred over electrodynamometer types because they…",
   "a": "Cost less with similar accuracy",
   "w": [
    "Are more delicate",
    "Need no multiplier"
   ],
   "why": "Per the notes.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m4g.0",
   "s": "m4g",
   "q": "The electrodynamometer replaces the permanent magnet with…",
   "a": "An air-core electromagnet",
   "w": [
    "A permanent coil",
    "An iron core"
   ],
   "why": "Field made by the same current.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m4g.1",
   "s": "m4g",
   "q": "A moving iron vane meter works on…",
   "a": "Both AC and DC",
   "w": [
    "DC only",
    "AC only"
   ],
   "why": "Repulsion is always in the same direction.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m4g.2",
   "s": "m4g",
   "q": "As an ammeter the moving iron meter coil has…",
   "a": "Few turns of large wire",
   "w": [
    "Many turns of fine wire",
    "One turn"
   ],
   "why": "To carry the rated current.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m4g.3",
   "s": "m4g",
   "q": "As a voltmeter the moving iron coil has…",
   "a": "Many turns of small wire",
   "w": [
    "Few turns of heavy wire",
    "No turns"
   ],
   "why": "High resistance.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m4g.4",
   "s": "m4g",
   "q": "A moving iron meter used on DC has an error due to…",
   "a": "Residual magnetism in the vanes",
   "w": [
    "Heat",
    "Frequency"
   ],
   "why": "Reversing the connections and averaging reduces it.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m4g.5",
   "s": "m4g",
   "q": "The emf in a thermocouple meter is proportional to…",
   "a": "The RMS value of the heater current",
   "w": [
    "The peak current only",
    "The frequency"
   ],
   "why": "Per the notes.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m4g.6",
   "s": "m4g",
   "q": "Thermocouple meters are especially useful at…",
   "a": "Very high frequencies",
   "w": [
    "DC only",
    "Very low frequencies"
   ],
   "why": "Greater accuracy at very high frequency.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m4h.0",
   "s": "m4h",
   "q": "A digital multimeter has an advantage of…",
   "a": "Higher input resistance, so less loading",
   "w": [
    "Lower accuracy",
    "Needing a needle"
   ],
   "why": "Per the notes.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m4h.1",
   "s": "m4h",
   "q": "A wattmeter needs two elements because power is…",
   "a": "Voltage times current",
   "w": [
    "Voltage plus current",
    "Current over voltage"
   ],
   "why": "One element for each.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m4h.2",
   "s": "m4h",
   "q": "A wattmeter is usually which type?",
   "a": "Electrodynamometer",
   "w": [
    "Moving iron",
    "Thermocouple"
   ],
   "why": "Voltage and current elements.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m4h.3",
   "s": "m4h",
   "q": "A balanced Wheatstone bridge is used to find…",
   "a": "An unknown resistance",
   "w": [
    "Frequency",
    "Capacitance"
   ],
   "why": "Three other resistances are known.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m4h.4",
   "s": "m4h",
   "q": "A bond tester is used to find…",
   "a": "Delaminations and disbonds",
   "w": [
    "Short circuits",
    "Insulation resistance"
   ],
   "why": "Bonded structures.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m4h.5",
   "s": "m4h",
   "q": "The wattmeter’s voltage element is…",
   "a": "The movable coil with a series resistor",
   "w": [
    "The stationary coils",
    "The magnet"
   ],
   "why": "Per the notes.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m4i.0",
   "s": "m4i",
   "q": "A logic probe typically indicates logic high with…",
   "a": "Red",
   "w": [
    "Green",
    "Amber"
   ],
   "why": "Notes: red.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m4i.1",
   "s": "m4i",
   "q": "Logic low is typically shown in…",
   "a": "Green",
   "w": [
    "Red",
    "Amber"
   ],
   "why": "Notes: green.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m4i.2",
   "s": "m4i",
   "q": "A tri-stated line is shown by…",
   "a": "All indicators off",
   "w": [
    "A flashing red",
    "Amber"
   ],
   "why": "The output is turned off.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m4i.3",
   "s": "m4i",
   "q": "A digital frequency meter works by…",
   "a": "Counting events within a set time interval",
   "w": [
    "Measuring voltage",
    "Charging a capacitor"
   ],
   "why": "Gate and counter.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m4i.4",
   "s": "m4i",
   "q": "The attenuator in an RF signal generator…",
   "a": "Keeps output impedance accurate and sets the level",
   "w": [
    "Generates the signal",
    "Controls the processor"
   ],
   "why": "Per the notes.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m4i.5",
   "s": "m4i",
   "q": "Which RF signal generator block produces the signal frequency?",
   "a": "The oscillator",
   "w": [
    "The attenuator",
    "The control block"
   ],
   "why": "Today it is normally a frequency synthesizer.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m4i.6",
   "s": "m4i",
   "q": "An audio frequency generator can produce…",
   "a": "Sine, square and triangle waves",
   "w": [
    "Only sine waves",
    "Only DC"
   ],
   "why": "Several waveforms.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m4j.0",
   "s": "m4j",
   "q": "The oscilloscope horizontal deflection uses a…",
   "a": "Sawtooth voltage",
   "w": [
    "Square wave",
    "DC voltage"
   ],
   "why": "It sweeps the beam left to right.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m4j.1",
   "s": "m4j",
   "q": "The beam is blanked during the…",
   "a": "Flyback",
   "w": [
    "Sweep",
    "Focus"
   ],
   "why": "The rapid return to the left.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m4j.2",
   "s": "m4j",
   "q": "The control grid voltage determines…",
   "a": "The intensity of the electron beam",
   "w": [
    "The sweep rate",
    "The focus"
   ],
   "why": "Controls electron flow.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m4j.3",
   "s": "m4j",
   "q": "The sine wave to be displayed is applied to the…",
   "a": "Vertical deflection plates",
   "w": [
    "Horizontal plates",
    "Control grid"
   ],
   "why": "The sweep supplies the horizontal movement.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m4j.4",
   "s": "m4j",
   "q": "A positive voltage on a deflection plate…",
   "a": "Attracts the electron beam",
   "w": [
    "Repels it",
    "Has no effect"
   ],
   "why": "Negative repels.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m4j.5",
   "s": "m4j",
   "q": "Leaving the intensity high on a stationary dot may…",
   "a": "Damage the screen",
   "w": [
    "Improve focus",
    "Slow the sweep"
   ],
   "why": "Per the notes.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m4j.6",
   "s": "m4j",
   "q": "The focus control…",
   "a": "Narrows the beam to a fine point",
   "w": [
    "Moves the trace up",
    "Sets the sweep rate"
   ],
   "why": "Avoids a fuzzy trace.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m4k.0",
   "s": "m4k",
   "q": "A short circuit is…",
   "a": "An unintentional low-resistance path",
   "w": [
    "A complete circuit",
    "An infinite resistance"
   ],
   "why": "It causes high current.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m4k.1",
   "s": "m4k",
   "q": "An open circuit has…",
   "a": "Infinite resistance",
   "w": [
    "Zero resistance",
    "High current"
   ],
   "why": "No complete path.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m4k.2",
   "s": "m4k",
   "q": "Voltage is measured with the meter…",
   "a": "Across the component",
   "w": [
    "In series",
    "Disconnected"
   ],
   "why": "Parallel connection.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m4k.3",
   "s": "m4k",
   "q": "A good connection checked with an ohmmeter reads…",
   "a": "Near zero",
   "w": [
    "Infinity",
    "Centre scale"
   ],
   "why": "It shows continuity.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m4k.4",
   "s": "m4k",
   "q": "An over-crimped connector pin might read…",
   "a": "Infinity or very high resistance",
   "w": [
    "Zero",
    "Normal"
   ],
   "why": "A poor connection.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m4k.5",
   "s": "m4k",
   "q": "Touching the probes during a resistance measurement can…",
   "a": "Add a parallel path and mislead the reading",
   "w": [
    "Improve accuracy",
    "Zero the meter"
   ],
   "why": "Per the notes.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m4k.6",
   "s": "m4k",
   "q": "Current is measured with the ammeter…",
   "a": "In series, by opening the circuit",
   "w": [
    "In parallel",
    "Across the source"
   ],
   "why": "Insert it in the current path.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m4l.0",
   "s": "m4l",
   "q": "Before testing a capacitor with an ohmmeter you should…",
   "a": "Remove it from the circuit and discharge it",
   "w": [
    "Leave it connected",
    "Charge it fully"
   ],
   "why": "Short its leads.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m4l.1",
   "s": "m4l",
   "q": "A good capacitor on an ohmmeter first reads…",
   "a": "A short, then moves toward infinity",
   "w": [
    "Infinity, then a short",
    "Centre scale"
   ],
   "why": "As it charges.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m4l.2",
   "s": "m4l",
   "q": "A capacitor that stays at a very low resistance is…",
   "a": "Shorted",
   "w": [
    "Good",
    "Open"
   ],
   "why": "Dielectric breakdown.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m4l.3",
   "s": "m4l",
   "q": "A needle stopping at an intermediate resistance suggests…",
   "a": "A leaky, deteriorating dielectric",
   "w": [
    "A good capacitor",
    "An open"
   ],
   "why": "It never reaches a high resistance.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m4l.4",
   "s": "m4l",
   "q": "A larger capacitor takes… to charge from the meter",
   "a": "Longer",
   "w": [
    "Less time",
    "The same time"
   ],
   "why": "Greater capacitance.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m4l.5",
   "s": "m4l",
   "q": "The common failure of an inductor is…",
   "a": "An open",
   "w": [
    "A short to ground",
    "Over-voltage"
   ],
   "why": "Open winding.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m4l.6",
   "s": "m4l",
   "q": "A good inductor on an ohmmeter reads…",
   "a": "The resistance of the coil",
   "w": [
    "Infinity",
    "Zero"
   ],
   "why": "Winding resistance.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m4m.0",
   "s": "m4m",
   "q": "In a series circuit with one open resistor, a voltmeter across the open resistor reads…",
   "a": "The full supply voltage",
   "w": [
    "Zero",
    "Half the supply"
   ],
   "why": "Kirchhoff’s voltage law.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m4m.1",
   "s": "m4m",
   "q": "A voltmeter across a good lamp in that circuit reads…",
   "a": "Zero",
   "w": [
    "The supply voltage",
    "Half"
   ],
   "why": "No current, no drop.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m4m.2",
   "s": "m4m",
   "q": "An ohmmeter across an open component reads…",
   "a": "Infinity",
   "w": [
    "Zero",
    "A low resistance"
   ],
   "why": "A discontinuity.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m4m.3",
   "s": "m4m",
   "q": "A short in a series circuit makes the current…",
   "a": "Greater than normal",
   "w": [
    "Zero",
    "Unchanged"
   ],
   "why": "Lower resistance.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m4m.4",
   "s": "m4m",
   "q": "A shorted resistor in a parallel circuit usually…",
   "a": "Blows the fuse",
   "w": [
    "Dims the lamps",
    "Opens the other branches"
   ],
   "why": "All current through the short.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m4m.5",
   "s": "m4m",
   "q": "To find a shorted resistor in a parallel circuit use…",
   "a": "An ohmmeter",
   "w": [
    "A voltmeter",
    "An ammeter"
   ],
   "why": "The fuse opens too fast.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m4m.6",
   "s": "m4m",
   "q": "An open in the parallel part of a series-parallel circuit makes the remaining lamp…",
   "a": "Dimmer",
   "w": [
    "Brighter",
    "Go out"
   ],
   "why": "Resistance up, current down.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "m4m.7",
   "s": "m4m",
   "q": "An open in the series part of a series-parallel circuit…",
   "a": "Stops current in the whole circuit",
   "w": [
    "Dims the lamp",
    "Has no effect"
   ],
   "why": "Series path broken.",
   "src": "notes",
   "t": "mcq"
  },
  {
   "id": "x0",
   "s": "m3l",
   "q": "A filter is a circuit that…",
   "a": "Selects or attenuates certain frequencies",
   "w": [
    "Amplifies all frequencies equally",
    "Stores energy only"
   ],
   "why": "Filters are frequency-selective: they pass some frequencies and attenuate the rest.",
   "src": "exam",
   "t": "mcq"
  },
  {
   "id": "x1",
   "s": "m3q",
   "q": "A transformer works on the principle of…",
   "a": "Mutual induction",
   "w": [
    "Self-capacitance",
    "Rectification"
   ],
   "why": "A changing primary flux induces a voltage in the secondary.",
   "src": "exam",
   "t": "mcq"
  },
  {
   "id": "x2",
   "s": "m3r",
   "q": "A ferrite-core transformer is used for…",
   "a": "Medium to high frequency applications",
   "w": [
    "Low-frequency power distribution",
    "DC supplies"
   ],
   "why": "Ferrite avoids the large losses iron has at higher frequencies.",
   "src": "exam",
   "t": "mcq"
  },
  {
   "id": "x3",
   "s": "m3g",
   "q": "Inductance opposes…",
   "a": "Changes in current, such as switching on and off",
   "w": [
    "A steady DC current",
    "Changes in resistance"
   ],
   "why": "The back emf opposes any change in current.",
   "src": "exam",
   "t": "mcq"
  },
  {
   "id": "x4",
   "s": "m4g",
   "q": "A moving iron meter works by…",
   "a": "Repulsion between two iron vanes",
   "w": [
    "Attraction to a permanent magnet",
    "Heating a thermocouple"
   ],
   "why": "Both vanes are magnetised with the same polarity, so they repel.",
   "src": "exam",
   "t": "mcq"
  },
  {
   "id": "x5",
   "s": "m4a",
   "q": "In an analog meter the controlling force is provided by the…",
   "a": "Hair spring",
   "w": [
    "Pointer",
    "Scale"
   ],
   "why": "The spring opposes the coil’s torque. (Recalled exam item; the notes call it the restraining spring.)",
   "src": "exam",
   "t": "mcq"
  },
  {
   "id": "x6",
   "s": "m3d",
   "q": "For a sine wave, V rms equals…",
   "a": "0.707 × V peak",
   "w": [
    "1.414 × V peak",
    "0.637 × V peak"
   ],
   "why": "Effective = 0.707 × peak.",
   "src": "exam",
   "t": "mcq"
  },
  {
   "id": "x7",
   "s": "m3d",
   "q": "The effective (RMS) value of an AC voltage is the value that…",
   "a": "Produces the same heating effect as an equal DC voltage",
   "w": [
    "Is the largest instantaneous value",
    "Is the average over a full cycle"
   ],
   "why": "Same heat in a resistor.",
   "src": "exam",
   "t": "mcq"
  },
  {
   "id": "x8",
   "s": "m3j",
   "q": "At resonance in an L-C circuit…",
   "a": "XL equals XC",
   "w": [
    "XL is zero",
    "XC is double XL"
   ],
   "why": "The reactances are equal and opposite.",
   "src": "exam",
   "t": "mcq"
  },
  {
   "id": "x9",
   "s": "m3j",
   "q": "The resonant frequency of a series L-C circuit is…",
   "a": "1/(2π√(LC))",
   "w": [
    "2π√(LC)",
    "1/(2πLC)"
   ],
   "why": "fr = 1/(2π√LC).",
   "src": "exam",
   "t": "mcq"
  },
  {
   "id": "x10",
   "s": "m3p",
   "q": "The real power of a balanced three-phase load is…",
   "a": "√3 × VL × IL × cosφ",
   "w": [
    "3 × VL × IL",
    "VL × IL ÷ √3"
   ],
   "why": "cosφ is the power factor.",
   "src": "exam",
   "t": "mcq"
  },
  {
   "id": "x11",
   "s": "m3p",
   "q": "A three-phase load takes 5.5 kW from a 230 V line at 15 A line current. Its power factor is about…",
   "a": "0.92",
   "w": [
    "0.55",
    "1.00"
   ],
   "why": "PF = 5500 ÷ (√3 × 230 × 15) ≈ 0.92.",
   "src": "exam",
   "t": "mcq"
  },
  {
   "id": "x12",
   "s": "m3i",
   "q": "In an inductive load the current…",
   "a": "Lags the voltage",
   "w": [
    "Leads the voltage",
    "Is in phase with the voltage"
   ],
   "why": "Inductive circuits have lagging current.",
   "src": "exam",
   "t": "mcq"
  },
  {
   "id": "x13",
   "s": "m3d",
   "q": "The average value of a symmetrical sine wave over a complete cycle is…",
   "a": "Zero",
   "w": [
    "0.707 × peak",
    "The peak value"
   ],
   "why": "The positive and negative halves cancel. (Recalled exam item.)",
   "src": "exam",
   "t": "mcq"
  },
  {
   "id": "x14",
   "s": "m3d",
   "q": "One complete sine-wave cycle has…",
   "a": "One positive peak and one negative peak",
   "w": [
    "Two positive peaks",
    "No peaks"
   ],
   "why": "A positive and a negative alternation.",
   "src": "exam",
   "t": "mcq"
  },
  {
   "id": "x15",
   "s": "m3e",
   "q": "A square wave can be used…",
   "a": "As a test signal when troubleshooting circuits",
   "w": [
    "To measure insulation resistance",
    "To rectify AC"
   ],
   "why": "Its sharp edges show the frequency response.",
   "src": "exam",
   "t": "mcq"
  },
  {
   "id": "x16",
   "s": "m3t",
   "q": "Transformer efficiency is…",
   "a": "Output power ÷ input power × 100%",
   "w": [
    "Input power ÷ output power × 100%",
    "Output voltage ÷ input voltage"
   ],
   "why": "Efficiency compares power out with power in.",
   "src": "exam",
   "t": "mcq"
  },
  {
   "id": "x17",
   "s": "m4d",
   "q": "An ohmmeter measures resistance and uses…",
   "a": "Its own internal battery",
   "w": [
    "The circuit’s own power",
    "A hand-cranked generator only"
   ],
   "why": "It is a self-excited meter.",
   "src": "exam",
   "t": "mcq"
  },
  {
   "id": "x18",
   "s": "m4b",
   "q": "A shunt resistor in an ammeter is used to…",
   "a": "Bypass the excess current around the movement",
   "w": [
    "Drop the excess voltage",
    "Raise the meter’s sensitivity"
   ],
   "why": "It is a parallel path. Shunts also set the ranges in a multirange ohmmeter.",
   "src": "exam",
   "t": "mcq"
  },
  {
   "id": "x19",
   "s": "m3s",
   "q": "A step-down transformer has a primary with…",
   "a": "More turns than the secondary",
   "w": [
    "Fewer turns than the secondary",
    "The same turns as the secondary"
   ],
   "why": "E2 < E1 means N2 < N1.",
   "src": "exam",
   "t": "mcq"
  },
  {
   "id": "x20",
   "s": "m3m",
   "q": "A passive filter is built from…",
   "a": "Resistors, capacitors and inductors only",
   "w": [
    "Op-amps",
    "Transistors"
   ],
   "why": "It has no active elements.",
   "src": "exam",
   "t": "mcq"
  },
  {
   "id": "x21",
   "s": "m3m",
   "q": "A filter that uses an active component such as an op-amp or transistor is…",
   "a": "An active filter",
   "w": [
    "A passive filter",
    "A tank circuit"
   ],
   "why": "Active filters need power.",
   "src": "exam",
   "t": "mcq"
  },
  {
   "id": "x23",
   "s": "m3f",
   "q": "The reciprocal of resistance is called…",
   "a": "Conductance",
   "w": [
    "Reactance",
    "Impedance"
   ],
   "why": "G = 1/R. (Recalled exam item.)",
   "src": "exam",
   "t": "mcq"
  },
  {
   "id": "x24",
   "s": "m3i",
   "q": "The real power in a single-phase AC circuit is…",
   "a": "VI cosφ",
   "w": [
    "V ÷ I",
    "VI sinφ"
   ],
   "why": "P = VI cosφ. V/I is resistance, not power.",
   "src": "exam",
   "t": "mcq"
  },
  {
   "id": "x25",
   "s": "m3o",
   "q": "In a delta connection the line voltage…",
   "a": "Equals the phase voltage",
   "w": [
    "Is √3 × the phase voltage",
    "Is half the phase voltage"
   ],
   "why": "VL = VP in delta.",
   "src": "exam",
   "t": "mcq"
  },
  {
   "id": "x26",
   "s": "m4a",
   "q": "Some current-measuring instruments work on the…",
   "a": "Magnetic effect of current",
   "w": [
    "Chemical effect of current",
    "Photoelectric effect"
   ],
   "why": "The coil’s field deflects the pointer.",
   "src": "exam",
   "t": "mcq"
  },
  {
   "id": "x28",
   "s": "m4j",
   "q": "The vertical position control of an oscilloscope…",
   "a": "Moves the trace up or down",
   "w": [
    "Changes the sweep rate",
    "Focuses the beam"
   ],
   "why": "Per the notes.",
   "src": "exam",
   "t": "mcq"
  },
  {
   "id": "x29",
   "s": "m4k",
   "q": "To measure the voltage drop across a component, connect the voltmeter…",
   "a": "In parallel with the component",
   "w": [
    "In series with the component",
    "Between the supply and ground only"
   ],
   "why": "Parallel connection.",
   "src": "exam",
   "t": "mcq"
  },
  {
   "id": "x30",
   "s": "m4h",
   "q": "A digital multimeter can measure…",
   "a": "Voltage, current and resistance",
   "w": [
    "Voltage only",
    "Resistance only"
   ],
   "why": "Typical multimeter functions.",
   "src": "exam",
   "t": "mcq"
  },
  {
   "id": "x31",
   "s": "m4h",
   "q": "Compared with an analog meter, a digital meter is…",
   "a": "Easier to read, because it shows numbers",
   "w": [
    "Harder to read",
    "Dependent on a pointer"
   ],
   "why": "Digital meters give a numeric display and higher input resistance.",
   "src": "exam",
   "t": "mcq"
  },
  {
   "id": "x32",
   "s": "m3d",
   "q": "To find an arithmetic average you…",
   "a": "Add the values and divide by how many there are",
   "w": [
    "Multiply the values together",
    "Take the largest value"
   ],
   "why": "Standard definition. (Recalled exam item.)",
   "src": "exam",
   "t": "mcq"
  },
  {
   "id": "x33",
   "s": "m3d",
   "q": "The peak-to-peak value of a symmetrical wave is…",
   "a": "Twice the peak value",
   "w": [
    "Equal to the peak value",
    "Half the peak value"
   ],
   "why": "Vpeak = Vpp ÷ 2.",
   "src": "exam",
   "t": "mcq"
  },
  {
   "id": "x34",
   "s": "m3e",
   "q": "The most common AC waveform is the…",
   "a": "Sinusoidal wave",
   "w": [
    "Square wave",
    "Sawtooth wave"
   ],
   "why": "Generators produce sine waves.",
   "src": "exam",
   "t": "mcq"
  },
  {
   "id": "x35",
   "s": "m3l",
   "q": "Filters are…",
   "a": "Frequency-selective circuits",
   "w": [
    "Voltage multipliers",
    "Current limiters"
   ],
   "why": "They select by frequency.",
   "src": "exam",
   "t": "mcq"
  },
  {
   "id": "x36",
   "s": "m4g",
   "q": "A meter that uses the heating effect of the current is the…",
   "a": "Thermocouple meter",
   "w": [
    "Moving iron meter",
    "Megger"
   ],
   "why": "A heater warms a thermocouple. (The recalled wording was unclear.)",
   "src": "exam",
   "t": "mcq"
  },
  {
   "id": "x37",
   "s": "m3b",
   "q": "A period of 25 ms means a frequency of…",
   "a": "40 Hz",
   "w": [
    "25 Hz",
    "400 Hz"
   ],
   "why": "f = 1/T = 1/0.025.",
   "src": "exam",
   "t": "mcq"
  },
  {
   "id": "x38",
   "s": "m3b",
   "q": "Frequency is measured in…",
   "a": "Hertz",
   "w": [
    "Seconds",
    "Henries"
   ],
   "why": "Cycles per second.",
   "src": "exam",
   "t": "mcq"
  },
  {
   "id": "x39",
   "s": "m3b",
   "q": "A 24 Hz signal has a period of about…",
   "a": "41.7 ms",
   "w": [
    "4.17 ms",
    "417 ms"
   ],
   "why": "T = 1/24 ≈ 0.0417 s.",
   "src": "exam",
   "t": "mcq"
  },
  {
   "id": "x40",
   "s": "m3s",
   "q": "The secondary turns are doubled with the primary voltage unchanged. The secondary voltage…",
   "a": "Doubles",
   "w": [
    "Halves",
    "Stays the same"
   ],
   "why": "E2 is proportional to N2.",
   "src": "exam",
   "t": "mcq"
  },
  {
   "id": "x41",
   "s": "m3j",
   "q": "The power factor of a parallel R-L-C circuit at resonance is…",
   "a": "Unity",
   "w": [
    "Zero",
    "0.5"
   ],
   "why": "The line current is in phase with the voltage. (Recalled exam item.)",
   "src": "exam",
   "t": "mcq"
  },
  {
   "id": "x42",
   "s": "m3g",
   "q": "In a series R-L circuit at fixed supply voltage, lowering the frequency makes the current…",
   "a": "Increase",
   "w": [
    "Decrease",
    "Stay the same"
   ],
   "why": "XL = 2πfL falls, so Z falls.",
   "src": "exam",
   "t": "mcq"
  },
  {
   "id": "x43",
   "s": "m3i",
   "q": "In an ideal purely capacitive circuit the real (active) power is…",
   "a": "Zero",
   "w": [
    "Maximum",
    "Equal to VI"
   ],
   "why": "Only reactive power exists. (Recalled exam item.)",
   "src": "exam",
   "t": "mcq"
  },
  {
   "id": "x44",
   "s": "m3o",
   "q": "In a star connection the line current…",
   "a": "Equals the phase current",
   "w": [
    "Is √3 × the phase current",
    "Is half the phase current"
   ],
   "why": "IL = IP in star.",
   "src": "exam",
   "t": "mcq"
  },
  {
   "id": "x46",
   "s": "m3o",
   "q": "In a star connection the line voltage is…",
   "a": "√3 × the phase voltage",
   "w": [
    "Equal to the phase voltage",
    "Half the phase voltage"
   ],
   "why": "VL = √3 VP in star.",
   "src": "exam",
   "t": "mcq"
  },
  {
   "id": "x47",
   "s": "m3d",
   "q": "The half-cycle average value of a sine wave is…",
   "a": "0.637 × peak",
   "w": [
    "0.707 × peak",
    "1.414 × peak"
   ],
   "why": "Lower than the 0.707 RMS value. (Recalled exam item; not defined in the notes.)",
   "src": "exam",
   "t": "mcq"
  },
  {
   "id": "x48",
   "s": "m3d",
   "q": "Peak value and maximum value are…",
   "a": "The same thing",
   "w": [
    "Different by a factor of √2",
    "Different by a factor of 2"
   ],
   "why": "Vpeak = Vmax.",
   "src": "exam",
   "t": "mcq"
  },
  {
   "id": "x49",
   "s": "m4j",
   "q": "An oscilloscope displays…",
   "a": "A signal’s voltage over time",
   "w": [
    "Resistance values",
    "Only a frequency number"
   ],
   "why": "Voltage on the vertical axis, time on the horizontal.",
   "src": "exam",
   "t": "mcq"
  },
  {
   "id": "x50",
   "s": "m3q",
   "q": "A transformer needs … to induce a voltage.",
   "a": "A changing magnetic flux",
   "w": [
    "A steady DC flux",
    "No flux at all"
   ],
   "why": "Faraday’s law: induction needs flux change.",
   "src": "exam",
   "t": "mcq"
  },
  {
   "id": "x51",
   "s": "m3i",
   "q": "Power factor is…",
   "a": "cosφ, the cosine of the angle between voltage and current",
   "w": [
    "sinφ",
    "tanφ"
   ],
   "why": "PF = cosφ.",
   "src": "exam",
   "t": "mcq"
  },
  {
   "id": "x52",
   "s": "m3i",
   "q": "In a series AC circuit the power factor equals…",
   "a": "R ÷ Z",
   "w": [
    "Z ÷ R",
    "X ÷ Z"
   ],
   "why": "cosφ = R/Z = true power ÷ apparent power.",
   "src": "exam",
   "t": "mcq"
  },
  {
   "id": "x53",
   "s": "m3i",
   "q": "Real power equals…",
   "a": "Apparent power × power factor",
   "w": [
    "Apparent power ÷ power factor",
    "Reactive power × power factor"
   ],
   "why": "P = S cosφ.",
   "src": "exam",
   "t": "mcq"
  },
  {
   "id": "x54",
   "s": "m3k",
   "q": "The bandwidth of a resonant circuit is measured between…",
   "a": "The 0.707 current (half-power) points",
   "w": [
    "The zero-current points",
    "The peak and the zero point"
   ],
   "why": "Per the notes.",
   "src": "exam",
   "t": "mcq"
  },
  {
   "id": "x55",
   "s": "m3l",
   "q": "A low-pass filter…",
   "a": "Passes frequencies below its cut-off and attenuates higher ones",
   "w": [
    "Passes only high frequencies",
    "Passes only a narrow band"
   ],
   "why": "That is its definition.",
   "src": "exam",
   "t": "mcq"
  },
  {
   "id": "x56",
   "s": "m4h",
   "q": "A multimeter is used to measure…",
   "a": "Voltage, current and resistance",
   "w": [
    "Frequency only",
    "Power only"
   ],
   "why": "Common electrical quantities.",
   "src": "exam",
   "t": "mcq"
  },
  {
   "id": "x57",
   "s": "m3d",
   "q": "In v = Vm sin(ωt), Vm is…",
   "a": "The peak value",
   "w": [
    "The RMS value",
    "The average value"
   ],
   "why": "It is the amplitude. (Recalled exam item.)",
   "src": "exam",
   "t": "mcq"
  },
  {
   "id": "x58",
   "s": "m3d",
   "q": "A voltage is v = 10√2 sin(ωt). Its RMS value is…",
   "a": "10 V",
   "w": [
    "14.1 V",
    "7.07 V"
   ],
   "why": "Vrms = Vm ÷ √2 = 10 V. (Rebuilt from a partly legible recall.)",
   "src": "exam",
   "t": "mcq"
  },
  {
   "id": "x59",
   "s": "m3t",
   "q": "A laminated transformer core reduces…",
   "a": "Eddy current losses",
   "w": [
    "Copper losses",
    "Flux leakage"
   ],
   "why": "Thin insulated sheets break up the eddy-current paths.",
   "src": "exam",
   "t": "mcq"
  },
  {
   "id": "x60",
   "s": "m3o",
   "q": "In a Y-Y transformer connection…",
   "a": "Both the primary and the secondary windings are joined at star (neutral) points",
   "w": [
    "Both sets of windings are joined in a ring (delta)",
    "The windings are connected in series"
   ],
   "why": "(Recalled exam item; not covered in the notes.)",
   "src": "exam",
   "t": "mcq"
  },
  {
   "id": "x61",
   "s": "m3b",
   "q": "The period of a wave is…",
   "a": "The time for one complete cycle",
   "w": [
    "The number of cycles per second",
    "The peak value"
   ],
   "why": "T = 1/f.",
   "src": "exam",
   "t": "mcq"
  },
  {
   "id": "x62",
   "s": "m3i",
   "q": "Reactive power equals (using RMS values)…",
   "a": "VI sinφ",
   "w": [
    "VI cosφ",
    "VI"
   ],
   "why": "S = VI, P = VI cosφ, Q = VI sinφ. (Recalled exam item.)",
   "src": "exam",
   "t": "mcq"
  },
  {
   "id": "x63",
   "s": "m3s",
   "q": "A transformer has 1000 primary turns on 250 V. For a 400 V secondary you need…",
   "a": "1600 turns",
   "w": [
    "625 turns",
    "400 turns"
   ],
   "why": "N2 = 1000 × 400 ÷ 250.",
   "src": "exam",
   "t": "mcq"
  },
  {
   "id": "x64",
   "s": "m3d",
   "q": "The instantaneous voltage is…",
   "a": "The voltage at a particular instant",
   "w": [
    "The RMS voltage",
    "The peak voltage"
   ],
   "why": "Any point on the wave.",
   "src": "exam",
   "t": "mcq"
  },
  {
   "id": "x65",
   "s": "m3f",
   "q": "Impedance is…",
   "a": "The total opposition to AC current in a circuit",
   "w": [
    "The opposition to DC only",
    "The reciprocal of reactance"
   ],
   "why": "Z, in ohms.",
   "src": "exam",
   "t": "mcq"
  },
  {
   "id": "x66",
   "s": "m3e",
   "q": "A wave that ramps up and then drops sharply is a…",
   "a": "Sawtooth wave",
   "w": [
    "Square wave",
    "Triangular wave"
   ],
   "why": "Linear rise, rapid fall.",
   "src": "exam",
   "t": "mcq"
  },
  {
   "id": "x67",
   "s": "m3j",
   "q": "Resonance occurs when…",
   "a": "XL and XC are equal in size and opposite in effect",
   "w": [
    "XL is zero",
    "R is zero"
   ],
   "why": "The reactances cancel.",
   "src": "exam",
   "t": "mcq"
  },
  {
   "id": "x68",
   "s": "m3j",
   "q": "In a series R-L-C circuit, decreasing the capacitance makes the resonant frequency…",
   "a": "Increase",
   "w": [
    "Decrease",
    "Stay the same"
   ],
   "why": "fr = 1/(2π√LC), so less C gives higher fr.",
   "src": "exam",
   "t": "mcq"
  },
  {
   "id": "x69",
   "s": "m3f",
   "q": "In a purely resistive AC circuit the current and voltage are…",
   "a": "In phase",
   "w": [
    "90° apart",
    "180° apart"
   ],
   "why": "A resistor has no phase shift.",
   "src": "exam",
   "t": "mcq"
  },
  {
   "id": "x70",
   "s": "m3t",
   "q": "An ideal transformer has…",
   "a": "No losses and no flux leakage",
   "w": [
    "Only copper losses",
    "Only iron losses"
   ],
   "why": "That is the ideal.",
   "src": "exam",
   "t": "mcq"
  },
  {
   "id": "x71",
   "s": "m3s",
   "q": "The secondary turns are tripled with the same primary voltage. The secondary voltage…",
   "a": "Triples, and for equal power the current falls to one third",
   "w": [
    "Falls to one third",
    "Is unchanged"
   ],
   "why": "E2 is proportional to N2; power in = power out.",
   "src": "exam",
   "t": "mcq"
  },
  {
   "id": "x72",
   "s": "m3s",
   "q": "A transformer whose output voltage is higher than its input is a…",
   "a": "Step-up transformer",
   "w": [
    "Step-down transformer",
    "Isolation transformer"
   ],
   "why": "N2 > N1.",
   "src": "exam",
   "t": "mcq"
  },
  {
   "id": "x73",
   "s": "m4f",
   "q": "A device that converts AC to DC is a…",
   "a": "Rectifier",
   "w": [
    "Inverter",
    "Transformer"
   ],
   "why": "Rectifiers feed AC meter movements.",
   "src": "exam",
   "t": "mcq"
  },
  {
   "id": "x74",
   "s": "m4b",
   "q": "An ammeter must not be connected…",
   "a": "Across a voltage source",
   "w": [
    "In series with the circuit",
    "In one branch of a parallel circuit"
   ],
   "why": "Its resistance is very low.",
   "src": "exam",
   "t": "mcq"
  },
  {
   "id": "x75",
   "s": "m4e",
   "q": "A megger measures…",
   "a": "High resistance, such as insulation resistance",
   "w": [
    "Low resistance only",
    "Frequency"
   ],
   "why": "It is a megohmmeter.",
   "src": "exam",
   "t": "mcq"
  },
  {
   "id": "x76",
   "s": "m4a",
   "q": "A d’Arsonval meter movement converts…",
   "a": "Electrical current into mechanical pointer movement",
   "w": [
    "Voltage into heat",
    "Frequency into light"
   ],
   "why": "The coil turns in proportion to the current.",
   "src": "exam",
   "t": "mcq"
  }
 ],
 "meta": {
  "secPerQ": 90
 }
}, { widgets: WIDGETS }));
