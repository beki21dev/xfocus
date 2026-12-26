/* ET-AV02.3 Digital Electronics */
SE.addPack({
 "id": "av023",
 "title": "ET-AV02.3 Digital Electronics",
 "lessons": [
  {
   "id": "a1",
   "mod": "Lesson 1 · Numbers and codes",
   "t": "Why digital, and how analogue becomes digital",
   "key": "A digital signal keeps only two wide level bands, so small noise cannot flip a 0 into a 1; ADC turns an analogue signal into bits by sampling, quantizing and encoding.",
   "teach": [
    "Analogue means continuous: infinitely many possible values between two extremes (temperature, pressure, speed are all inherently analogue). Digital means discrete, countable values. A digital quantity is usually made from an analogue one by Analogue-to-Digital Conversion (ADC).",
    "ADC has three steps. 1) Sampling and holding looks at the signal at regular instants and holds each value, so time becomes discrete. 2) Quantizing rounds each held value to the nearest allowed level, so amplitude becomes discrete. 3) Encoding writes each quantized value as a fixed-length group of bits.",
    "Digital wins because 0 and 1 each own a wide voltage band: small electrical noise does not change the meaning. It is also easier to design, more accurate, more programmable, easy to store and easy to fabricate as ICs. On aircraft the TMC (thrust management), FMC (flight management) and ADC (Air Data Computer) are digital. Note that ADC also means analogue-to-digital converter, so use context."
   ],
   "facts": [
    "ADC steps: sample and hold, quantize, encode",
    "Sampling discretizes time; quantizing discretizes amplitude",
    "Digital advantages: easier design, accuracy, programmability, noise immunity, storage, IC form",
    "ADC can mean Air Data Computer or Analogue-to-Digital Conversion"
   ]
  },
  {
   "id": "a2",
   "mod": "Lesson 1 · Numbers and codes",
   "t": "Number systems: bases and what a digit is worth",
   "key": "In every base, value = sum of (digit x base^position), counting positions from 0 at the right.",
   "teach": [
    "Three things decide what a digit is worth: the digit itself, its position and the base (radix). Decimal is base 10 (0 to 9), binary base 2 (0, 1), octal base 8 (0 to 7) and hexadecimal base 16 (0 to 9 then A to F, where A = 10 up to F = 15). Humans use decimal; digital circuits use binary because a switch is on or off.",
    "Octal and hexadecimal are shorthand for binary because 8 = 2^3 and 16 = 2^4: one octal digit stands for exactly 3 bits and one hex digit for exactly 4. The left-most bit is the MSB and the right-most is the LSB. A group of 4 bits is a nibble and 8 bits a byte; the smallest unit of data is the bit."
   ],
   "facts": [
    "Decimal base 10, binary 2, octal 8, hex 16",
    "Hex symbols: 0-9 then A=10, B=11, C=12, D=13, E=14, F=15",
    "Bit = 1 binary digit; nibble = 4 bits; byte = 8 bits",
    "Largest number in n bits = 2^n - 1 (4 bits: 15)"
   ]
  },
  {
   "id": "a3",
   "mod": "Lesson 1 · Numbers and codes",
   "t": "Converting between number systems",
   "key": "Other base to decimal: multiply and add. Decimal to other base: divide by the new base and read the remainders bottom to top. Binary to octal or hex: regroup bits in 3s or 4s from the right.",
   "teach": [
    "Other base to decimal: weigh each digit by base^position and add (11101 in base 2 = 16+8+4+0+1 = 29). Decimal to another base: divide repeatedly by the new base. Each remainder is the next digit, the first remainder being the least significant digit, so you read the remainders from bottom to top. 29 gives 11101 in binary, 35 in octal and 1D in hex.",
    "Between two non-decimal bases the long way is X to decimal to Y. For binary and octal or hex use the shortcut: group bits in threes (octal) or fours (hex) starting from the right, padding the left with zeros, then write each group as one digit. Hex to binary is the reverse: write each digit as 4 bits. Always check the base subscript: a bare 25 could be 25, 21 or 37."
   ],
   "facts": [
    "Binary to octal: groups of 3 from the right",
    "Binary to hex: groups of 4 from the right",
    "Decimal to other base: remainders read bottom to top",
    "11101 (2) = 29; 10101 (2) = 25 (8) = 15 (16) = 21"
   ]
  },
  {
   "id": "a4",
   "mod": "Lesson 1 · Numbers and codes",
   "t": "Binary, octal and hex arithmetic",
   "key": "The method is the same in every base: only the carry threshold and the borrowed amount (2, 8 or 16) change.",
   "teach": [
    "Binary addition has four rules: 0+0=0, 0+1=1, 1+0=1 and 1+1=0 carry 1 (10). Subtraction: 0-1 needs a borrow, giving 10-1 = 1. Multiplication is simpler than decimal: 1x1 = 1, everything else 0, and you shift and add. Division is long division where each quotient digit is 1 (divisor fits, subtract) or 0 (does not fit, bring down the next bit).",
    "In octal, carry a 1 when a column reaches 8: 6 + 5 = 11 decimal = 13 octal. In hex, carry at 16 and borrow 16: B + 9 = 20 = one 16 and 4 so write 4, carry 1. Octal subtraction borrows 8 and hex subtraction borrows 16. Check by converting to decimal: 37 + 25 in octal = 64 octal (31 + 21 = 52 = 6x8 + 4)."
   ],
   "facts": [
    "1 + 1 = 10 in binary (sum 0, carry 1)",
    "Octal carry at 8; hex carry at 16",
    "101 x 11 = 1111 (5 x 3 = 15)",
    "1000 / 10 = 100 (8 / 2 = 4)"
   ]
  },
  {
   "id": "a5",
   "mod": "Lesson 1 · Numbers and codes",
   "t": "Complements: 1's and 2's",
   "key": "2's complement = invert every bit, then add 1; adding it is the same as subtracting, so a computer needs only an adder.",
   "teach": [
    "The 1's complement flips every bit. The 2's complement is the 1's complement plus 1 (add at the LSB) and is used to represent negative numbers. For 10110: 1's = 01001, 2's = 01010. Do the two steps in order: invert, then add 1. Forgetting the +1 gives only the 1's complement.",
    "The 2's complement of N is the number you add to N to reach zero when the carry is thrown away. So A - B = A + (2's complement of B), dropping the carry out of the left end. Example, 9 - 5 in 4 bits: 5 = 0101, 2's complement 1011, 1001 + 1011 = 1 0100, drop carry, result 0100 = 4."
   ],
   "facts": [
    "1's complement: invert all bits",
    "2's complement: 1's complement + 1",
    "Subtraction by adding the 2's complement; discard the final carry"
   ]
  },
  {
   "id": "a6",
   "mod": "Lesson 1 · Numbers and codes",
   "t": "Binary codes: BCD, Excess-3 and Gray",
   "key": "BCD writes each decimal digit in 4 bits, Excess-3 is BCD plus 3, and Gray changes only one bit between neighbours.",
   "teach": [
    "A code is a group of symbols standing for a number or character. Weighted codes give each bit position a fixed weight (8421 BCD: 8, 4, 2, 1). Non-weighted codes do not: Excess-3 and Gray. Four bits give sixteen patterns but BCD uses only 0000 to 1001; 1010 to 1111 are not valid BCD digits. BCD is easy to read but needs more bits than pure binary: 37 is 0011 0111 (8 bits) against 100101 (6 bits).",
    "Excess-3 is the 8421 BCD word with 0011 added, so BCD 0100 (4) becomes 0111. It is self-complementing: inverting the bits gives the 9's complement. Gray code is a unit-distance code (one bit changes between successive values) and is cyclic. It is not used for arithmetic. Shaft encoders use it because several binary bits can flip at slightly different instants and read a wrong position, whereas with Gray only one bit flips. Binary to Gray: copy the MSB, then XOR each binary bit with the bit to its left."
   ],
   "facts": [
    "8421 BCD is weighted; Excess-3 and Gray are non-weighted",
    "Excess-3 = BCD + 3 (0011)",
    "Gray: only one bit changes between adjacent values; used in shaft encoders",
    "BCD digits 1010 to 1111 are invalid"
   ]
  },
  {
   "id": "a7",
   "mod": "Lesson 1 · Numbers and codes",
   "t": "Converting between binary, BCD and Excess-3",
   "key": "BCD is the centre: go through decimal, then write each decimal digit in 4 bits.",
   "teach": [
    "Binary to BCD: convert to decimal, then write each decimal digit as 4 bits. (11101) = 29 = 0010 1001 in BCD. BCD to binary: read each group as one decimal digit, then convert the decimal to binary. Remember BCD is decimal digits written in bits, not binary.",
    "BCD to Excess-3: add 0011 to every 4-bit group. (1001) BCD = 9, 9 + 3 = 12 = 1100, so XS-3 is 1100. For 29: 0010 1001 becomes 0101 1100. Excess-3 to BCD: subtract 0011 from every group. (10011010) XS-3 gives 0110 0111 = 67 in BCD."
   ],
   "facts": [
    "Binary to BCD: through decimal",
    "BCD to XS-3: add 0011 to each group",
    "XS-3 to BCD: subtract 0011 from each group"
   ]
  },
  {
   "id": "a8",
   "mod": "Lesson 1 · Numbers and codes",
   "t": "Alphanumeric codes: ASCII, BCDIC, EBCDIC",
   "key": "Characters in a code = 2^bits: ASCII 7 bits (128), BCDIC 6 bits (64), EBCDIC 8 bits (256).",
   "teach": [
    "Alphanumeric (character) codes represent numbers and letters; keyboards, monitors and mice are interfaced using them. A usable code needs at least 10 digits plus 26 letters = 36 items. ASCII is 7-bit, 128 characters, the most widely used worldwide, with A to Z continuous. BCDIC is 6-bit, 64 characters. EBCDIC is IBM's 8-bit code (256 characters) made from BCDIC, used mainly in large IBM computers.",
    "One rule gives all three sizes: characters = 2^bits. EBCDIC letters are not continuous: there are gaps between I and J and between R and S (A to I = C1 to C9, J to R = D1 to D9, S to Z = E2 to E9). ASCII slide patterns are shown as 8 bits for convenience, but real ASCII is 7 bits. Extras not on slides: ASCII 0 = 48, A = 65, a = 97."
   ],
   "facts": [
    "ASCII 7-bit, 128; BCDIC 6-bit, 64; EBCDIC 8-bit, 256",
    "EBCDIC letter codes have gaps; ASCII letters are continuous",
    "10 digits + 26 letters = 36 minimum characters"
   ]
  },
  {
   "id": "a9",
   "mod": "Lesson 1 · Numbers and codes",
   "t": "Parity and error detection",
   "key": "A parity bit is chosen so the total number of 1s (parity bit included) is even or odd; it detects an error but cannot correct or locate it.",
   "teach": [
    "Noise can flip a bit in transmission. An error-detecting code adds extra data so the receiver can tell something went wrong; a plain parity bit is the simplest. Data bits plus parity bit form a code word. Count the 1s in the data, then choose the parity bit that makes the total match the rule: even parity (total even) or odd parity (total odd). Example, data 1010001 has three 1s: even parity adds a 1 giving 10100011; odd parity adds a 0 giving 10100010.",
    "The receiver recounts. If the count breaks the agreed rule, at least one bit changed, but it cannot say which. A single parity bit detects any odd number of flipped bits; two flips cancel and go unnoticed. It never corrects (the slide summary wrongly says detect and correct; correction needs Hamming-type codes). Parity position is a convention: the slides say MSB but the examples put it at the right end. Even-parity bit = XOR of all data bits."
   ],
   "facts": [
    "Even parity: total 1s even, parity bit included",
    "Odd parity: total 1s odd, parity bit included",
    "Parity detects odd numbers of flipped bits; two flips cancel",
    "Parity does not correct errors"
   ]
  },
  {
   "id": "g1",
   "mod": "Lesson 2 · Logic gates",
   "t": "Gates, logic levels and truth tables",
   "key": "A gate decides one output from its inputs by one fixed rule; a truth table lists the output for every input combination (2^n rows).",
   "teach": [
    "A logic gate is the basic building block of a digital circuit: one or more inputs, one output, inputs named A, B, C and output Q or Y. Each terminal is at low (0) or high (1): about 0 V and about +5 V in most gates. In positive logic (the normal case) high voltage = logic 1. In negative logic low voltage = logic 1 and high voltage = logic 0. Gates need a power supply and there is always a propagation delay between input and output.",
    "A truth table lists the output for every combination of inputs; with n inputs it has 2^n rows (2 inputs: 4, 3 inputs: 8). For combined gates add a column per stage and fill them left to right, listing inputs in binary counting order. Aircraft logic follows the same MIL/ANSI symbols as any other equipment. Commercially gates are sold as ICs."
   ],
   "facts": [
    "Positive logic: high = 1. Negative logic: low = 1",
    "n inputs give 2^n truth-table rows",
    "Gate: one output (usually), delay always present"
   ]
  },
  {
   "id": "g2",
   "mod": "Lesson 2 · Logic gates",
   "t": "Basic gates: AND, OR, NOT and the buffer",
   "key": "AND = all inputs 1, OR = any input 1, NOT = invert, buffer = same level with more drive.",
   "teach": [
    "AND: output is 1 only when all inputs are 1 (logical multiplication, Y = AB). OR: output is 1 if at least one input is 1 (Y = A + B). NOT (inverter): one input, output is the opposite, Y = A'. A buffer outputs the same logic level but gives extra current drive and regularizes levels at an interface. A small circle on a symbol's output or input means inversion.",
    "Think of AND as switches in series (both must be on), OR as switches in parallel (either is enough). AND works as an enable/inhibit gate: Y = Data x Enable follows Data when Enable = 1 and stays 0 when Enable = 0. OR works as an event detector, for example over-temperature OR over-pressure raises one warning. CMOS NOT gates build square-wave oscillators and clocks."
   ],
   "facts": [
    "AND: output 1 only if all inputs are 1",
    "OR: output 1 if any input is 1",
    "NOT inverts; buffer does not",
    "AND = enable/inhibit gate; OR = event detector"
   ]
  },
  {
   "id": "g3",
   "mod": "Lesson 2 · Logic gates",
   "t": "NAND, NOR and the universal gates",
   "key": "NAND is 0 only when all inputs are 1; NOR is 1 only when all inputs are 0; each alone can build every other gate.",
   "teach": [
    "NAND = AND followed by NOT: output is low only if all inputs are high. NOR = OR followed by NOT: output is high only if all inputs are low. They are derived gates. A gate with an OR shape and a circle on the output is a NOR; with an AND shape and a circle it is a NAND. Two memory sentences answer many exam questions: NAND = 0 only if all 1; NOR = 1 only if all 0.",
    "NAND and NOR are universal gates: either one can build NOT, AND and OR, and those three make any function. With NAND: tie both inputs together for NOT, (A.A)' = A'; NAND followed by NAND-as-NOT gives AND; NAND-as-NOT on each input into a NAND gives OR. With NOR: tie inputs for NOT; NOR followed by NOR-as-NOT gives OR; NOR-as-NOT on each input into a NOR gives AND."
   ],
   "facts": [
    "NAND: 0 only if all inputs 1",
    "NOR: 1 only if all inputs 0",
    "NAND and NOR are universal; XOR is not",
    "Tying inputs together makes a NOT from NAND or NOR"
   ]
  },
  {
   "id": "g4",
   "mod": "Lesson 2 · Logic gates",
   "t": "XOR and XNOR",
   "key": "XOR is 1 when the inputs differ (a difference detector); XNOR is 1 when they are the same (an equality detector).",
   "teach": [
    "Exclusive-OR output is 1 when its inputs are different (X = AB' + A'B); with two inputs 1 and 1 gives 0. It is the odd-number-of-1s detector. Exclusive-NOR is its inversion: 1 when the inputs are the same (AB + A'B'), so its output is low when the inputs differ.",
    "XOR and XNOR build parity generators and checkers, and the half adder (sum = A XOR B, carry = A AND B). Even-parity bit = XOR of all the data bits, and an XNOR chain gives the odd-parity bit. The extra curved line on the input side of the OR symbol marks the exclusive gates; a circle on the output makes it the XNOR."
   ],
   "facts": [
    "XOR = 1 when inputs differ",
    "XNOR = 1 when inputs are equal",
    "XOR/XNOR build parity generators/checkers and adders"
   ]
  },
  {
   "id": "g5",
   "mod": "Lesson 2 · Logic gates",
   "t": "Tri-state gates and Hi-Z",
   "key": "A tri-state output can go high, low or open (Hi-Z), so many devices can share one line if only one drives at a time.",
   "teach": [
    "A tri-state gate has logic 0, logic 1 and a high-impedance state (Hi-Z). Hi-Z effectively removes the device's influence from the circuit, so multiple circuits can share the same output line. Tri-state outputs appear in registers, bus drivers and flip-flops in the 7400 and 4000 series, and in microprocessors, RAM and memory.",
    "Three output modes: current sinking (low, pulls current in), current sourcing (high, pushes current out) and floating (Hi-Z, effectively disconnected). A shared line is a one-lane road: one driver speaks, the rest go Hi-Z. Hi-Z is not logic 0: a low output actively pulls the line down, Hi-Z does nothing at all."
   ],
   "facts": [
    "Third state = high impedance (Hi-Z)",
    "Hi-Z removes the output's influence; allows shared lines",
    "Hi-Z is not logic 0"
   ]
  },
  {
   "id": "b1",
   "mod": "Lesson 3 · Boolean rules and equations",
   "t": "Boolean algebra: terms and rules",
   "key": "Boolean algebra uses only 0 and 1 (1 + 1 = 1), and a handful of rules let you shrink any expression.",
   "teach": [
    "Boolean algebra, invented by George Boole in 1854, analyses and simplifies logic circuits using only 0 and 1. A + B is OR, AB is AND, a bar or prime is NOT. A variable is a symbol, a complement is its inverse and a literal is a variable or its complement. A sum term (OR of literals) is 0 only if every literal is 0; a product term (AND of literals) is 1 only if every literal is 1.",
    "The 12 rules: A+0 = A; A+1 = 1; A.0 = 0; A.1 = A; A+A = A; A+A' = 1; A.A = A; A.A' = 0; (A')' = A; A+AB = A; A+A'B = A+B; (A+B)(A+C) = A+BC. Laws: commutative, associative and distributive. Trap: A+BC is not (A+B)C, and A+A = A, not 2A."
   ],
   "facts": [
    "A + A' = 1 and A . A' = 0",
    "A + A = A and A . A = A",
    "Absorption: A + AB = A",
    "A + A'B = A + B"
   ]
  },
  {
   "id": "b2",
   "mod": "Lesson 3 · Boolean rules and equations",
   "t": "From circuit to expression to truth table",
   "key": "Work from the inputs to the output, writing each gate's expression as you pass it.",
   "teach": [
    "Start at the leftmost inputs and write the expression for each gate; the output of one gate becomes the input to the next. A and B into an AND, C through a NOT, both into an OR gives Y = AB + C'. AND is done before OR unless brackets say otherwise. For the truth table, n inputs give 2^n rows, list inputs in binary order and add a column per inner gate.",
    "For Y = AB + C', the output for ABC = 000 to 111 is 1, 0, 1, 0, 1, 0, 1, 1. The reverse is also asked: given an expression, pick the circuit by working gate by gate."
   ],
   "facts": [
    "Write the expression gate by gate from inputs to output",
    "AND before OR unless brackets",
    "Y = AB + C' output for ABC = 000..111: 1,0,1,0,1,0,1,1"
   ]
  },
  {
   "id": "b3",
   "mod": "Lesson 3 · Boolean rules and equations",
   "t": "De Morgan's theorems",
   "key": "Break the bar, change the sign: (AB)' = A' + B' and (A+B)' = A'B'.",
   "teach": [
    "Theorem 1: the complement of a product is the sum of the complements, (A.B)' = A' + B'. Theorem 2: the complement of a sum is the product of the complements, (A+B)' = A'.B'. Large bars can be broken between variables by changing the sign (AND to OR and OR to AND); each variable then keeps its own bar. Use parentheses around terms where bars have been broken.",
    "It follows that a NAND gate equals an OR gate with inverted inputs, and a NOR gate equals an AND gate with inverted inputs. Break the long bar first: (A + BC)' = A'.(BC)' = A'(B' + C'). A truth table proves it: the (AB)' column and the A' + B' column match for all four rows."
   ],
   "facts": [
    "(AB)' = A' + B'",
    "(A+B)' = A'B'",
    "NAND = OR with inverted inputs; NOR = AND with inverted inputs"
   ]
  },
  {
   "id": "b4",
   "mod": "Lesson 3 · Boolean rules and equations",
   "t": "Simplifying Boolean equations by algebra",
   "key": "Expand the brackets first, then use the rules to absorb terms; the result is the same behaviour with fewer gates.",
   "teach": [
    "Four steps: write the Boolean equation; apply as many rules and laws as possible to cut terms and variables; remove brackets; draw the reduced circuit. A simpler circuit has fewer gates, so lower cost, space and power and fewer places to fail.",
    "Example f = AB + A(B + C) + B(B + C). Expand: AB + AB + AC + BB + BC. AB + AB = AB and BB = B, so AB + AC + B + BC. B + AB = B and B + BC = B, leaving f = B + AC. Expand first, then hunt for pairs to absorb; skipping the expansion is why people get stuck."
   ],
   "facts": [
    "Expand, then absorb with A + AB = A and A + A = A",
    "f = AB + A(B+C) + B(B+C) simplifies to B + AC"
   ]
  },
  {
   "id": "b5",
   "mod": "Lesson 3 · Boolean rules and equations",
   "t": "Karnaugh maps: SOP and POS",
   "key": "A K-map folds the truth table so neighbours differ by one variable; circling groups of 2^k neighbouring cells cancels the variables that change.",
   "teach": [
    "A K-map reduces an SOP expression. A 2-, 3- or 4-variable map has 4, 8 or 16 cells. Labels run 00, 01, 11, 10 (Gray order), not binary order, so that adjacent cells differ by one variable. The map wraps: left and right edges touch, and so do top and bottom. Mark each term, circle 1s in rectangles of 1, 2, 4, 8 or 16 (never 3 or 6, no diagonals) as large as possible; groups may overlap; each circle gives one product term from the variables that stay constant.",
    "SOP (e.g. AB + A'C): in a term 1 = unbarred, 0 = barred, and you group 1s. POS (e.g. (A+B)(A'+C)): group 0s, each group gives a sum term, and 0 = unbarred, 1 = barred. Example: f = Sum m(2, 3, 6, 7, 12, 14) over ABCD. The block m2, m3, m6, m7 has A = 0 and C = 1 constant, giving A'C. m12 and m14 touch across the edge with A, B and D' constant, giving ABD'. So f = A'C + ABD'."
   ],
   "facts": [
    "2/3/4 variables = 4/8/16 cells",
    "Labels in Gray order 00, 01, 11, 10",
    "Groups are 1, 2, 4, 8, 16, no diagonals, may overlap and wrap",
    "SOP groups 1s; POS groups 0s"
   ]
  },
  {
   "id": "b6",
   "mod": "Lesson 3 · Boolean rules and equations",
   "t": "NAND-only realization",
   "key": "An AND-OR network becomes a NAND-NAND network because two inversions cancel.",
   "teach": [
    "Any SOP expression is an AND level followed by an OR level. Replacing every gate by a NAND gives the same output. For f = AB + CD: f = ((AB + CD)')' and, by De Morgan, f = ((AB)'.(CD)')'. So NAND(A,B) and NAND(C,D) feed a third NAND: three 2-input NAND gates and nothing else.",
    "Because only one type of gate is needed, circuits are cheaper and simpler to build as ICs. This is the NAND gate method named in the slides as the second simplification method alongside the K-map."
   ],
   "facts": [
    "AND-OR = NAND-NAND",
    "f = AB + CD needs three 2-input NAND gates"
   ]
  },
  {
   "id": "i1",
   "mod": "Lesson 4 · Logic gate integrated circuits",
   "t": "Logic families: TTL and the bipolar group",
   "key": "Bipolar families (TTL, ECL) are fast and reliable but power-hungry; TTL is built around the NAND gate and the 7400 series.",
   "teach": [
    "Logic gate ICs make circuits smaller and cheaper. The two standard families are TTL (Transistor-Transistor Logic, 7400 series) and CMOS (Complementary Metal-Oxide Semiconductor, 4000 series). The bipolar group is DL, RTL, DTL, ECL and TTL. Basic TTL uses mainly NPN transistors, diodes and diffused resistors, with transistors either in cut-off or in saturation; its basic building block is the NAND gate, and its input stage uses multiple-emitter transistors.",
    "ECL is the fastest family (gigahertz range) but uses high power. TTL sub-families: standard (5400/7400, quad two-input NAND), low-power (74L00, high resistances, slower), high-power (74H00, faster, more power) and Schottky (a Schottky diode added to the NAND gate; twice the speed of high-power TTL at the same power; the diode stops the transistor saturating). Further types: low-power Schottky, advanced low-power Schottky, advanced Schottky."
   ],
   "facts": [
    "TTL = 7400 series; CMOS = 4000 series",
    "TTL's building block is the NAND gate; multiple-emitter transistors",
    "ECL: fastest, high power; L = low power, H = high power, S = Schottky fast"
   ]
  },
  {
   "id": "i2",
   "mod": "Lesson 4 · Logic gate integrated circuits",
   "t": "MOS families and CMOS versus TTL",
   "key": "CMOS draws current only when switching, so it is low power, quiet and wide-supply; TTL is faster and sturdier.",
   "teach": [
    "MOS logic uses field-effect transistors: PMOS (P-channel), NMOS (N-channel, high speed and density) and CMOS (both P and N channel on one substrate), plus Bi-MOS (bipolar and MOS together). CMOS has very low power consumption, speeds above 100 MHz, a single supply of +3 V to +18 V (VDD) and is used in battery circuits. At rest one of the two complementary transistors is always off, so almost no current flows.",
    "Comparison: bipolar (TTL) is better in speed and reliability; MOS (CMOS) is better in power consumption and noise immunity. Logic levels: TTL 0 to 0.8 V for 0 and 2.0 to 5 V for 1 (VCC); CMOS 0 to 1.5 V and 3.0 to 18 V (VDD). CMOS is more easily damaged by static electricity than TTL, so use anti-static precautions (wrist strap, antistatic bag)."
   ],
   "facts": [
    "CMOS: low power, high noise immunity, supply +3 to +18 V, static sensitive",
    "TTL: faster and more reliable, 5 V VCC",
    "TTL 0 = 0 to 0.8 V, 1 = 2.0 to 5 V; CMOS 0 = 0 to 1.5 V, 1 = 3.0 to 18 V"
   ]
  },
  {
   "id": "i3",
   "mod": "Lesson 4 · Logic gate integrated circuits",
   "t": "Performance parameters: delay, fan-out and noise margin",
   "key": "Propagation delay measures speed, fan-out how many loads an output can drive, and noise margin the safety gap against noise.",
   "teach": [
    "Seven parameters compare logic technologies: logic levels; propagation delay (time for the output to respond to a change at the input, a measure of speed); power dissipation (P = VCC x ICC); noise immunity (sensitivity to environmental noise); fan-out (how many loads one output can drive); fan-in (the number of inputs on a gate, so a 3-input gate has fan-in 3); and noise margin (the difference between the tolerable output and input ranges).",
    "Fan-out depends on output impedance and is the smaller of IOH/IIH (high, sourcing) and IOL/IIL (low, sinking). High-level noise margin = VOH(min) - VIH(min); low-level = VIL(max) - VOL(max). Standard TTL: VOH 2.4, VIH 2.0, VIL 0.8, VOL 0.4, so both margins are 0.4 V. With IOH = 400 uA, IIH = 40 uA (10) and IOL = 16 mA, IIL = 1.6 mA (10), fan-out is 10. Note the textbook name for load imposed by an input is unit load."
   ],
   "facts": [
    "Propagation delay: input-to-output response time; smaller = faster",
    "Power = VCC x ICC",
    "Fan-out: loads one output can drive (typical TTL = 10); fan-in: number of inputs",
    "Noise margin: VOH(min) - VIH(min) and VIL(max) - VOL(max)"
   ]
  },
  {
   "id": "i4",
   "mod": "Lesson 4 · Logic gate integrated circuits",
   "t": "IC integration scales and packaging",
   "key": "Scale names rank IC size from SSI up to ULSI; DIP is the most common package, surface-mount parts are always soldered, and the notch marks pin 1.",
   "teach": [
    "Six scales by gate count: SSI (fewer than about 12), MSI (about 12 to 99), LSI (about 100 to 9,999), VLSI (about 10,000 to 99,999), SLSI (about 100,000 to 999,999), ULSI (1,000,000 or more). Sources differ slightly, so check against your slide; the exam question bank puts 100 to 1,000 gates in LSI and lists ROM, RAM and ALU as LSI. A 7400 is SSI, a microprocessor VLSI or beyond.",
    "Packages: TO-5 can (through-hole), flat pack (surface mount), DIP dual inline package (two parallel rows of pins, through-hole or socket, the most widely used), SOP small-outline (surface mount, always soldered) and PGA pin grid array. All ICs are polarized: a notch or dot marks pin 1. Viewed from the top, pin numbers go counter-clockwise: down the left side, across the bottom, up the right (the slide summary wrongly says clockwise)."
   ],
   "facts": [
    "Scales: SSI, MSI, LSI, VLSI, SLSI, ULSI",
    "DIP is the most widely used package",
    "Surface-mount packages are always soldered",
    "Pin 1 is at the notch or dot; numbers go counter-clockwise from above"
   ]
  },
  {
   "id": "x1",
   "mod": "Beyond your notes · from the practice exam",
   "t": "Adders, flip-flops, decoders, multiplexers, shift registers and counters",
   "key": "These building blocks are in the practice exam but not in the notes you shared; learn the one-line job of each.",
   "teach": [
    "(extra, not in your notes) A half adder adds two bits: 2 inputs, 2 outputs (sum = A XOR B, carry = A AND B). A full adder adds a carry-in as well: 3 inputs, 2 outputs. A flip-flop stores one bit. A decoder converts a binary code into one active output line (3-to-8: 3 inputs, 8 outputs); an encoder does the reverse.",
    "(extra, not in your notes) A multiplexer combines several inputs into one output chosen by select lines: n select lines pick from 2^n inputs, so a 4-input mux needs 2. A shift register holds several bits and shifts them along, so it both stores multiple bits and transfers data serially. A binary counter needs one flip-flop per bit (4 bits = 4 flip-flops); a modulus counter resets after reaching its modulus."
   ],
   "facts": [
    "Half adder: 2 in, 2 out. Full adder: 3 in, 2 out",
    "Flip-flop = 1 bit of storage",
    "3-to-8 decoder = 8 outputs; 4-input mux = 2 select lines",
    "4-bit counter = 4 flip-flops"
   ]
  }
 ],
 "questions": [
  {
   "t": "mcq",
   "s": "a1",
   "q": "Which ADC step makes time discrete?",
   "a": "Sampling and holding",
   "w": [
    "Quantizing",
    "Encoding"
   ],
   "why": "Sampling looks at the signal only at regular instants, so time is no longer continuous.",
   "src": "notes",
   "id": "a1.avuvv8"
  },
  {
   "t": "mcq",
   "s": "a1",
   "q": "What does the quantizing step do to each held sample?",
   "a": "Rounds it to the nearest allowed amplitude level",
   "w": [
    "Writes it out as a group of bits",
    "Looks at it only at regular instants"
   ],
   "why": "Quantizing discretizes amplitude: the held value is forced onto the closest allowed level. Writing bits is encoding.",
   "src": "notes",
   "id": "a1.18zhf86"
  },
  {
   "t": "mcq",
   "s": "a1",
   "q": "Why does a digital signal tolerate small electrical noise better than an analogue one?",
   "a": "Each logic level owns a wide voltage band, so a small disturbance does not change which level it reads as",
   "w": [
    "Digital signals use much higher voltages than analogue ones",
    "Digital circuits remove all noise before processing"
   ],
   "why": "Noise only matters if it pushes the voltage into the other band. In analogue, any shift changes the value itself.",
   "src": "notes",
   "id": "a1.kip8x7"
  },
  {
   "t": "mcq",
   "s": "a1",
   "q": "An analogue-to-digital converter is only as accurate as the:",
   "a": "Sampling rate",
   "w": [
    "Amplitude",
    "Frequency of the analogue input"
   ],
   "why": "A higher sampling rate captures the signal at more instants, so the digital copy follows it more closely.",
   "src": "notes",
   "id": "a1.cx73rx"
  },
  {
   "t": "mcq",
   "s": "a1",
   "q": "Sample and hold is a technique used in:",
   "a": "Analogue-to-digital conversion",
   "w": [
    "Digital-to-analogue conversion",
    "Moving coil instruments"
   ],
   "why": "Sampling and holding is step one of ADC: it freezes the signal so it can be quantized and encoded.",
   "src": "notes",
   "id": "a1.1vdcyux"
  },
  {
   "t": "mcq",
   "s": "a1",
   "q": "On a list with the TMC and FMC, the letters ADC most likely mean:",
   "a": "Air Data Computer",
   "w": [
    "Analogue-to-Digital Converter",
    "Automatic Decoding Circuit"
   ],
   "why": "In this module ADC has two meanings: the aircraft system (Air Data Computer) and the process of conversion. The list of aircraft computers tells you which.",
   "src": "notes",
   "id": "a1.x34goo"
  },
  {
   "t": "recall",
   "s": "a1",
   "q": "The three steps of ADC",
   "a": "sampling and holding, quantizing, encoding",
   "w": [],
   "why": "",
   "src": "notes",
   "id": "a1.1t11ypb"
  },
  {
   "t": "cloze",
   "s": "a1",
   "q": "Quantizing makes the _____ of the signal discrete.",
   "a": "amplitude",
   "alt": [
    "level"
   ],
   "w": [],
   "why": "",
   "src": "notes",
   "id": "a1.i9kfvz"
  },
  {
   "t": "mcq",
   "s": "a2",
   "q": "In digital systems, the operation of circuitry and data is represented using which number system?",
   "a": "Binary numbers",
   "w": [
    "Decimal numbers",
    "Octal numbers"
   ],
   "why": "A switch or transistor has two states, so two digits are enough and reliable.",
   "src": "exam",
   "id": "a2.1ky0wf5"
  },
  {
   "t": "mcq",
   "s": "a2",
   "q": "The decimal number system is base:",
   "a": "10",
   "w": [
    "2",
    "8"
   ],
   "why": "Decimal uses ten digits, 0 to 9.",
   "src": "exam",
   "id": "a2.m0rvon"
  },
  {
   "t": "mcq",
   "s": "a2",
   "q": "The octal number system is base:",
   "a": "8",
   "w": [
    "10",
    "16"
   ],
   "why": "Octal uses the eight digits 0 to 7.",
   "src": "exam",
   "id": "a2.1gebz1z"
  },
  {
   "t": "mcq",
   "s": "a2",
   "q": "Which number system uses alphanumeric characters?",
   "a": "Hexadecimal",
   "w": [
    "Octal",
    "Decimal"
   ],
   "why": "Hex needs 16 symbols, so after 0 to 9 it borrows the letters A to F.",
   "src": "exam",
   "id": "a2.1mzrei4"
  },
  {
   "t": "mcq",
   "s": "a2",
   "q": "A collection of four bits is called a:",
   "a": "Nibble",
   "w": [
    "Byte",
    "Bit"
   ],
   "why": "4 bits = nibble, 8 bits = byte, 1 bit = bit.",
   "src": "exam",
   "id": "a2.1syltg4"
  },
  {
   "t": "mcq",
   "s": "a2",
   "q": "Which number system is base 16?",
   "a": "Hexadecimal",
   "w": [
    "Binary",
    "Octal"
   ],
   "why": "16 symbols, 0 to 9 and A to F.",
   "src": "exam",
   "id": "a2.ww2kdh"
  },
  {
   "t": "mcq",
   "s": "a2",
   "q": "What is the smallest unit of digital data?",
   "a": "Bit",
   "w": [
    "Nibble",
    "Byte"
   ],
   "why": "A bit is one binary digit, the smallest unit; a nibble is 4 bits and a byte is 8.",
   "src": "exam",
   "id": "a2.11qind7"
  },
  {
   "t": "mcq",
   "s": "a2",
   "q": "The decimal number system has base:",
   "a": "10",
   "w": [
    "2",
    "16"
   ],
   "why": "Ten digits, 0 to 9.",
   "src": "exam",
   "id": "a2.1flj463"
  },
  {
   "t": "mcq",
   "s": "a2",
   "q": "The binary number system has base:",
   "a": "2",
   "w": [
    "8",
    "10"
   ],
   "why": "Only the digits 0 and 1.",
   "src": "exam",
   "id": "a2.147owy3"
  },
  {
   "t": "mcq",
   "s": "a2",
   "q": "How many symbols are used in hexadecimal notation?",
   "a": "16",
   "w": [
    "8",
    "10"
   ],
   "why": "0 to 9 (ten) plus A to F (six) is sixteen.",
   "src": "exam",
   "id": "a2.7iisd9"
  },
  {
   "t": "mcq",
   "s": "a2",
   "q": "A collection of eight bits is called a:",
   "a": "Byte",
   "w": [
    "Word",
    "Kilobyte"
   ],
   "why": "8 bits = 1 byte. A word depends on the machine, and a kilobyte is a thousand-odd bytes.",
   "src": "notes",
   "id": "a2.1fcucyl"
  },
  {
   "t": "mcq",
   "s": "a2",
   "q": "Which of the following is not a valid octal digit?",
   "a": "9",
   "w": [
    "7",
    "5"
   ],
   "why": "Octal digits run 0 to 7 only; reaching 8 needs a carry (8 is written 10).",
   "src": "notes",
   "id": "a2.p202dk"
  },
  {
   "t": "mcq",
   "s": "a2",
   "q": "What is the base of a hexadecimal number system?",
   "a": "16",
   "w": [
    "8",
    "10"
   ],
   "why": "16 symbols: 0 to 9 and A to F.",
   "src": "notes",
   "id": "a2.1sdm291"
  },
  {
   "t": "mcq",
   "s": "a2",
   "q": "The largest decimal number that can be represented using 4 binary digits is:",
   "a": "15",
   "w": [
    "16",
    "14"
   ],
   "why": "4 bits give 2^4 = 16 patterns starting at 0, so the largest is 16 - 1 = 15 (1111).",
   "src": "notes",
   "id": "a2.1uhltiv"
  },
  {
   "t": "mcq",
   "s": "a2",
   "q": "Which binary number represents decimal value 0?",
   "a": "0",
   "w": [
    "1",
    "Both of them"
   ],
   "why": "Binary 0 is zero. Binary 1 is one.",
   "src": "notes",
   "id": "a2.om2aqu"
  },
  {
   "t": "mcq",
   "s": "a2",
   "q": "How many bits are required to represent (255) in decimal as a binary number?",
   "a": "8",
   "w": [
    "7",
    "6"
   ],
   "why": "255 = 11111111 (eight 1s). 7 bits only reach 127 and 6 bits only 63.",
   "src": "notes",
   "id": "a2.1xgww7u"
  },
  {
   "t": "mcq",
   "s": "a2",
   "q": "Why are octal and hexadecimal used as shorthand for binary?",
   "a": "Because 8 = 2^3 and 16 = 2^4, so one digit maps to exactly 3 or 4 bits with no arithmetic",
   "w": [
    "Because they use fewer symbols than binary",
    "Because computers calculate natively in octal and hex"
   ],
   "why": "The digit boundaries line up with groups of bits. That is why conversion is only regrouping.",
   "src": "notes",
   "id": "a2.58k9qr"
  },
  {
   "t": "mcq",
   "s": "a2",
   "q": "Which three things decide the value a digit contributes to a number?",
   "a": "The digit, its position, and the base",
   "w": [
    "The digit and its position only",
    "The base and the number of digits only"
   ],
   "why": "Same digit 5 is worth 5, 50 or 500 by position, and 5 in base 8 or 16 weighs differently again.",
   "src": "notes",
   "id": "a2.1apxxkl"
  },
  {
   "t": "mcq",
   "s": "a2",
   "q": "In hexadecimal, the letter E stands for decimal:",
   "a": "14",
   "w": [
    "15",
    "13"
   ],
   "why": "A=10, B=11, C=12, D=13, E=14, F=15.",
   "src": "notes",
   "id": "a2.90fizj"
  },
  {
   "t": "mcq",
   "s": "a3",
   "q": "What is the decimal equivalent of (110111.01) in binary?",
   "a": "55.25",
   "w": [
    "45.50",
    "22.50"
   ],
   "why": "Integer 110111 = 32+16+4+2+1 = 55. The fraction .01 = 0 x 1/2 + 1 x 1/4 = 0.25.",
   "src": "exam",
   "id": "a3.1i3vizj"
  },
  {
   "t": "mcq",
   "s": "a3",
   "q": "What is the decimal equivalent of (2AF) in hexadecimal?",
   "a": "687",
   "w": [
    "175",
    "512"
   ],
   "why": "2 x 256 + 10 x 16 + 15 x 1 = 512 + 160 + 15 = 687.",
   "src": "exam",
   "id": "a3.pwjay6"
  },
  {
   "t": "mcq",
   "s": "a3",
   "q": "What is the octal equivalent of (11111010.1011) in binary?",
   "a": "372.54",
   "w": [
    "FA.B",
    "136.23"
   ],
   "why": "Group in threes outward from the point: 011 111 010 = 3 7 2, and .101 100 = .5 4. FA.B is the hex answer.",
   "src": "exam",
   "id": "a3.f3dxxa"
  },
  {
   "t": "mcq",
   "s": "a3",
   "q": "What is the binary equivalent of (2CE.6E8) in hexadecimal?",
   "a": "1011001110.011011101",
   "w": [
    "1101001101.001011010",
    "1111000011.101010101"
   ],
   "why": "Each hex digit is 4 bits: 2=0010, C=1100, E=1110, then .6=0110, E=1110, 8=1000. Drop the leading and trailing zeros.",
   "src": "exam",
   "id": "a3.1xcz688"
  },
  {
   "t": "mcq",
   "s": "a3",
   "q": "Convert (111111110010) in binary to hexadecimal.",
   "a": "(FF2)",
   "w": [
    "(EE2)",
    "(2FE)"
   ],
   "why": "Groups of four from the right: 1111 1111 0010 = F F 2. The order is not reversed.",
   "src": "exam",
   "id": "a3.cdrslo"
  },
  {
   "t": "mcq",
   "s": "a3",
   "q": "Convert (1001.0010) in binary to decimal.",
   "a": "9.125",
   "w": [
    "90.125",
    "9.0125"
   ],
   "why": "1001 = 9. The fraction .0010 = 1/8 = 0.125.",
   "src": "exam",
   "id": "a3.1bzt5oy"
  },
  {
   "t": "mcq",
   "s": "a3",
   "q": "Convert (8B3F) in hexadecimal to binary.",
   "a": "1000101100111111",
   "w": [
    "3564",
    "1111110001101010"
   ],
   "why": "8=1000, B=1011, 3=0011, F=1111, joined in order. 3564 is not binary at all.",
   "src": "exam",
   "id": "a3.pkksq6"
  },
  {
   "t": "mcq",
   "s": "a3",
   "q": "Convert (101) in binary to decimal.",
   "a": "5",
   "w": [
    "4",
    "6"
   ],
   "why": "1x4 + 0x2 + 1x1 = 5.",
   "src": "exam",
   "id": "a3.19l0m4n"
  },
  {
   "t": "mcq",
   "s": "a3",
   "q": "Which of the following numbers is the largest: (F5) in hex, (11001001) in binary, (323) in octal?",
   "a": "(F5) in hex",
   "w": [
    "(11001001) in binary",
    "(323) in octal"
   ],
   "why": "F5 = 15x16+5 = 245; 11001001 = 128+64+8+1 = 201; 323 octal = 3x64+2x8+3 = 211. Compare in decimal.",
   "src": "notes",
   "id": "a3.wjrpxw"
  },
  {
   "t": "mcq",
   "s": "a3",
   "q": "The hexadecimal number (2D) is equal to which decimal number?",
   "a": "45",
   "w": [
    "43",
    "41"
   ],
   "why": "2 x 16 + 13 = 45.",
   "src": "notes",
   "id": "a3.a6su6z"
  },
  {
   "t": "mcq",
   "s": "a3",
   "q": "What is the decimal equivalent of (1010) in binary?",
   "a": "10",
   "w": [
    "8",
    "12"
   ],
   "why": "8 + 0 + 2 + 0 = 10.",
   "src": "notes",
   "id": "a3.5d1o39"
  },
  {
   "t": "mcq",
   "s": "a3",
   "q": "Convert (1111) in binary to hexadecimal.",
   "a": "F",
   "w": [
    "A",
    "9"
   ],
   "why": "1111 is 15, which is the single hex symbol F.",
   "src": "notes",
   "id": "a3.tngu8x"
  },
  {
   "t": "mcq",
   "s": "a3",
   "q": "The binary number (1001) is equivalent to which decimal number?",
   "a": "9",
   "w": [
    "5",
    "7"
   ],
   "why": "8 + 0 + 0 + 1 = 9.",
   "src": "notes",
   "id": "a3.1w3ktyx"
  },
  {
   "t": "mcq",
   "s": "a3",
   "q": "Convert (47) in decimal to binary.",
   "a": "101111",
   "w": [
    "110111",
    "100111"
   ],
   "why": "47 = 32+8+4+2+1 = 101111. Repeated division gives remainders 1,1,1,1,0,1 from the bottom up.",
   "src": "notes",
   "id": "a3.1ufgzz8"
  },
  {
   "t": "mcq",
   "s": "a3",
   "q": "The binary number (111) is equal to which decimal number?",
   "a": "7",
   "w": [
    "5",
    "6"
   ],
   "why": "4 + 2 + 1 = 7.",
   "src": "notes",
   "id": "a3.ns9cas"
  },
  {
   "t": "mcq",
   "s": "a3",
   "q": "Why must the remainders in repeated division be read from bottom to top?",
   "a": "The first remainder is the least significant digit, so the last one is the most significant",
   "w": [
    "The first remainder is the most significant digit",
    "It makes the number larger"
   ],
   "why": "Division peels off the lowest place first. Reading top to bottom writes the number backwards.",
   "src": "notes",
   "id": "a3.1um0gzs"
  },
  {
   "t": "mcq",
   "s": "a3",
   "q": "Binary 10101 is grouped in threes from the right and padded as 010 | 101. What is it in octal?",
   "a": "25",
   "w": [
    "52",
    "21"
   ],
   "why": "010 = 2 and 101 = 5, read left to right. 21 is the decimal value of the same number.",
   "src": "notes",
   "id": "a3.1rpb55y"
  },
  {
   "t": "mcq",
   "s": "a3",
   "q": "When converting binary to hexadecimal by grouping, you start grouping from:",
   "a": "The right-hand end (LSB), padding the left with zeros",
   "w": [
    "The left-hand end (MSB), padding the right with zeros",
    "The binary point only, in any direction"
   ],
   "why": "Groups must line up with place values counted from the LSB. Padding goes on the left, where zeros do not change the value.",
   "src": "notes",
   "id": "a3.certqi"
  },
  {
   "t": "recall",
   "s": "a3",
   "q": "Decimal to another base, in one phrase",
   "a": "divide by the base and read the remainders bottom to top",
   "w": [],
   "why": "",
   "src": "notes",
   "id": "a3.18gvwxo"
  },
  {
   "t": "cloze",
   "s": "a3",
   "q": "To convert a non-decimal number to another non-decimal base the long way, go through _____.",
   "a": "decimal",
   "alt": [],
   "w": [],
   "why": "",
   "src": "notes",
   "id": "a3.2ovb7q"
  },
  {
   "t": "mcq",
   "s": "a4",
   "q": "In binary addition, 1 + 1 equals:",
   "a": "10",
   "w": [
    "11",
    "1"
   ],
   "why": "Two 1s make decimal 2, which is written 10 in binary: sum 0, carry 1.",
   "src": "notes",
   "id": "a4.1srer92"
  },
  {
   "t": "mcq",
   "s": "a4",
   "q": "What is the sum of (101) and (11) in binary?",
   "a": "1000",
   "w": [
    "110",
    "111"
   ],
   "why": "5 + 3 = 8 = 1000. Column by column: 1+1 = 0 carry 1, then 0+1+1 = 0 carry 1, then 1+1 = 10.",
   "src": "notes",
   "id": "a4.68nl08"
  },
  {
   "t": "mcq",
   "s": "a4",
   "q": "Multiply (101) by (11) in binary.",
   "a": "1111",
   "w": [
    "111",
    "1101"
   ],
   "why": "101 x 1 = 101; shifted once and added: 101 + 1010 = 1111, which is 5 x 3 = 15.",
   "src": "notes",
   "id": "a4.1snwizh"
  },
  {
   "t": "mcq",
   "s": "a4",
   "q": "Subtract (1010) from (1111) in binary.",
   "a": "0101",
   "w": [
    "1001",
    "0010"
   ],
   "why": "15 - 10 = 5 = 0101. Bitwise, 1111 - 1010 flips only the places where the second number is 1.",
   "src": "notes",
   "id": "a4.170motm"
  },
  {
   "t": "mcq",
   "s": "a4",
   "q": "What is the result of dividing (1000) by (10) in binary?",
   "a": "100",
   "w": [
    "10",
    "1000"
   ],
   "why": "8 / 2 = 4 = 100. Dividing by 10 shifts one place right.",
   "src": "notes",
   "id": "a4.1fjskwy"
  },
  {
   "t": "mcq",
   "s": "a4",
   "q": "Which of the following is a valid binary multiplication?",
   "a": "(101) x (11) = (1111)",
   "w": [
    "(101) x (11) = (1011)",
    "(101) x (11) = (111)"
   ],
   "why": "5 x 3 = 15 = 1111. Check any answer by converting to decimal.",
   "src": "notes",
   "id": "a4.grs3zy"
  },
  {
   "t": "mcq",
   "s": "a4",
   "q": "When the octal number (37) is subtracted from (55), what is the resulting decimal number?",
   "a": "14",
   "w": [
    "19",
    "16"
   ],
   "why": "55 octal = 45 and 37 octal = 31, so 45 - 31 = 14.",
   "src": "notes",
   "id": "a4.a3lru0"
  },
  {
   "t": "mcq",
   "s": "a4",
   "q": "Octal 37 + 25 equals:",
   "a": "64",
   "w": [
    "62",
    "72"
   ],
   "why": "7+5 = 12 = one 8 and 4 so write 4 carry 1; 3+2+1 = 6. Answer 64 octal (31+21 = 52 = 6x8+4).",
   "src": "notes",
   "id": "a4.1cf9wq4"
  },
  {
   "t": "mcq",
   "s": "a4",
   "q": "Hexadecimal 5C - 2F equals:",
   "a": "2D",
   "w": [
    "33",
    "3D"
   ],
   "why": "C (12) - F (15) cannot be done, so borrow 16: 28 - 15 = 13 = D. Then 5 - 1 - 2 = 2. Check: 92 - 47 = 45 = 2D.",
   "src": "notes",
   "id": "a4.cx3q2f"
  },
  {
   "t": "mcq",
   "s": "a4",
   "q": "Why does octal addition write 6 + 5 as 13?",
   "a": "11 decimal is one group of 8 plus 3, and octal carries whenever a column reaches 8",
   "w": [
    "Octal always adds 2 to the sum",
    "Because 6 + 5 = 13 in every base"
   ],
   "why": "The carry threshold equals the base: 8 in octal, 16 in hex, 2 in binary.",
   "src": "notes",
   "id": "a4.1cemv7r"
  },
  {
   "t": "mcq",
   "s": "a5",
   "q": "What is the 2's complement of 1010111, using seven bits?",
   "a": "0101001",
   "w": [
    "0101010",
    "1101001"
   ],
   "why": "Invert: 0101000. Add 1: 0101001. The 0101010 option forgets the carry in the +1.",
   "src": "exam",
   "id": "a5.lnk8e0"
  },
  {
   "t": "mcq",
   "s": "a5",
   "q": "What is the 2's complement of (101101011) in binary?",
   "a": "010010101",
   "w": [
    "110010101",
    "010010100"
   ],
   "why": "Invert: 010010100, then add 1: 010010101. 010010100 is only the 1's complement.",
   "src": "notes",
   "id": "a5.1os4m1q"
  },
  {
   "t": "mcq",
   "s": "a5",
   "q": "What is the 2's complement of (1010) in binary?",
   "a": "0110",
   "w": [
    "1110",
    "0101"
   ],
   "why": "Invert: 0101, add 1: 0110. 0101 is only the 1's complement.",
   "src": "notes",
   "id": "a5.1rrofyw"
  },
  {
   "t": "mcq",
   "s": "a5",
   "q": "Subtract (0011) from (1010) in binary using 2's complement.",
   "a": "0111",
   "w": [
    "1001",
    "0101"
   ],
   "why": "2's complement of 0011 is 1101. 1010 + 1101 = 10111; drop the carry: 0111 (10 - 3 = 7).",
   "src": "notes",
   "id": "a5.5m40gk"
  },
  {
   "t": "mcq",
   "s": "a5",
   "q": "Subtract (11) from (1001) in binary using 2's complement.",
   "a": "0110",
   "w": [
    "1010",
    "1100"
   ],
   "why": "4-bit 0011 has 2's complement 1101. 1001 + 1101 = 10110; drop the carry: 0110 (9 - 3 = 6).",
   "src": "notes",
   "id": "a5.1tz4dqq"
  },
  {
   "t": "mcq",
   "s": "a5",
   "q": "What is the 1's complement of 10110?",
   "a": "01001",
   "w": [
    "01010",
    "10111"
   ],
   "why": "Just flip each bit. 01010 is the 2's complement.",
   "src": "notes",
   "id": "a5.11cx7co"
  },
  {
   "t": "mcq",
   "s": "a5",
   "q": "Why do computers like 2's complement?",
   "a": "Adding the 2's complement of B to A equals A - B, so one adder handles both + and -",
   "w": [
    "It makes numbers shorter",
    "It removes the need for binary altogether"
   ],
   "why": "Throwing away the carry makes N + (2's complement of N) = 0, so the complement behaves like the negative of N.",
   "src": "notes",
   "id": "a5.1b0ycs8"
  },
  {
   "t": "mcq",
   "s": "a5",
   "q": "The steps to form a 2's complement are:",
   "a": "Invert every bit, then add 1",
   "w": [
    "Add 1, then invert every bit",
    "Invert only the MSB"
   ],
   "why": "Adding 1 first gives a different number. Order matters.",
   "src": "notes",
   "id": "a5.1a6dshw"
  },
  {
   "t": "cloze",
   "s": "a5",
   "q": "The 2's complement equals the 1's complement plus _____.",
   "a": "1",
   "alt": [],
   "w": [],
   "why": "",
   "src": "notes",
   "id": "a5.5y66gc"
  },
  {
   "t": "mcq",
   "s": "a6",
   "q": "What is the unique characteristic of Gray code?",
   "a": "Only one bit changes between adjacent values",
   "w": [
    "It is a weighted code",
    "It is an unweighted code"
   ],
   "why": "Gray is a unit-distance code. (It is also unweighted, but this property is what makes it unique among the options.)",
   "src": "exam",
   "id": "a6.fph25i"
  },
  {
   "t": "mcq",
   "s": "a6",
   "q": "The X + 3 (Excess-3) code is:",
   "a": "BCD + 3",
   "w": [
    "Gray code + 3",
    "BCD - 3"
   ],
   "why": "Excess-3 adds 0011 to each 8421 BCD digit, so BCD 4 (0100) becomes 0111.",
   "src": "exam",
   "id": "a6.1p2m5pt"
  },
  {
   "t": "mcq",
   "s": "a6",
   "q": "Which pair contains examples of unweighted codes?",
   "a": "Excess-3 and Gray code",
   "w": [
    "8421 BCD and 2421",
    "ASCII and EBCDIC"
   ],
   "why": "Weighted codes (8421, 2421) let you add place values. Excess-3 and Gray have no assigned weights.",
   "src": "exam",
   "id": "a6.151m4ik"
  },
  {
   "t": "mcq",
   "s": "a6",
   "q": "Which code assigns fixed positional weights to its bit positions?",
   "a": "8421 BCD",
   "w": [
    "Gray code",
    "Excess-3 code"
   ],
   "why": "8421 means the positions weigh 8, 4, 2, 1.",
   "src": "exam",
   "id": "a6.1uh1h47"
  },
  {
   "t": "mcq",
   "s": "a6",
   "q": "Which is an example of an unweighted code?",
   "a": "Gray code",
   "w": [
    "8421 BCD",
    "Natural binary"
   ],
   "why": "Natural binary and 8421 are weighted; Gray has no position weights.",
   "src": "exam",
   "id": "a6.ynjt3z"
  },
  {
   "t": "mcq",
   "s": "a6",
   "q": "The binary number 10010101 is ____ in Gray code.",
   "a": "11011111",
   "w": [
    "10110011",
    "11111011"
   ],
   "why": "Copy the MSB (1). Each next bit is binary XOR the bit to its left: 1,1,0,1,1,1,1,1.",
   "src": "notes",
   "id": "a6.1348xlo"
  },
  {
   "t": "mcq",
   "s": "a6",
   "q": "Why do shaft position encoders use Gray code?",
   "a": "Only one bit flips per step, so a misread during a transition is at most one position out",
   "w": [
    "It needs fewer bits than binary",
    "It is the only code a computer can add"
   ],
   "why": "In binary, 0111 to 1000 flips four bits at slightly different times and can briefly read a wildly wrong position.",
   "src": "notes",
   "id": "a6.192p32c"
  },
  {
   "t": "mcq",
   "s": "a6",
   "q": "Which 4-bit patterns are not valid BCD digits?",
   "a": "1010 to 1111",
   "w": [
    "0000 to 0101",
    "1000 and 1001"
   ],
   "why": "BCD uses only the first ten patterns, 0000 to 1001.",
   "src": "notes",
   "id": "a6.j188ck"
  },
  {
   "t": "mcq",
   "s": "a6",
   "q": "Decimal 37 is written in BCD as:",
   "a": "0011 0111",
   "w": [
    "100101",
    "0010 0101"
   ],
   "why": "Each decimal digit gets its own 4 bits: 3 = 0011, 7 = 0111. 100101 is the pure binary value.",
   "src": "notes",
   "id": "a6.4o5ntk"
  },
  {
   "t": "mcq",
   "s": "a6",
   "q": "Why is BCD less efficient than pure binary?",
   "a": "It needs more bits for the same number",
   "w": [
    "It cannot represent the digit 9",
    "It is only used for letters"
   ],
   "why": "37 needs 8 bits in BCD but only 6 in binary, because 6 of the 16 patterns per group go unused.",
   "src": "notes",
   "id": "a6.1ghgaqh"
  },
  {
   "t": "mcq",
   "s": "a6",
   "q": "Which statement about Gray code is true?",
   "a": "It cannot be used for arithmetic operations",
   "w": [
    "Its bit positions have weights 8, 4, 2, 1",
    "It is made by adding 3 to BCD"
   ],
   "why": "Gray is not an arithmetic code. Weights 8421 belong to BCD, and adding 3 gives Excess-3.",
   "src": "notes",
   "id": "a6.1ugvmsh"
  },
  {
   "t": "recall",
   "s": "a6",
   "q": "Excess-3 in one phrase",
   "a": "BCD plus 0011 (3)",
   "w": [],
   "why": "",
   "src": "notes",
   "id": "a6.6ugqeb"
  },
  {
   "t": "mcq",
   "s": "a7",
   "q": "What is the BCD representation of decimal 943?",
   "a": "100101000011",
   "w": [
    "110101000011",
    "1110101111"
   ],
   "why": "Each digit separately: 9 = 1001, 4 = 0100, 3 = 0011. 1110101111 is the pure binary value of 943.",
   "src": "exam",
   "id": "a7.45l393"
  },
  {
   "t": "mcq",
   "s": "a7",
   "q": "What is the BCD form of the binary number 11101?",
   "a": "0010 1001",
   "w": [
    "0001 1101",
    "0010 0101"
   ],
   "why": "11101 = 29. Then 2 = 0010 and 9 = 1001. 0001 1101 just regroups the bits, which is not BCD.",
   "src": "notes",
   "id": "a7.1fwiz3g"
  },
  {
   "t": "mcq",
   "s": "a7",
   "q": "Convert (1001) BCD to Excess-3.",
   "a": "1100",
   "w": [
    "1001",
    "0110"
   ],
   "why": "Add 0011: 1001 + 0011 = 1100 (9 + 3 = 12).",
   "src": "notes",
   "id": "a7.1q4u6xo"
  },
  {
   "t": "mcq",
   "s": "a7",
   "q": "Convert the Excess-3 number 10011010 to BCD.",
   "a": "0110 0111",
   "w": [
    "1100 1101",
    "1001 1010"
   ],
   "why": "Subtract 0011 from each group: 1001 - 0011 = 0110 (6) and 1010 - 0011 = 0111 (7). The value is 67.",
   "src": "notes",
   "id": "a7.cza3jk"
  },
  {
   "t": "mcq",
   "s": "a7",
   "q": "Convert BCD 0010 1001 to Excess-3.",
   "a": "0101 1100",
   "w": [
    "0100 1100",
    "0101 1101"
   ],
   "why": "Add 0011 to each group: 0010 + 0011 = 0101 and 1001 + 0011 = 1100.",
   "src": "notes",
   "id": "a7.1aecmqv"
  },
  {
   "t": "mcq",
   "s": "a7",
   "q": "To convert BCD 0010 1001 to pure binary, the first step is:",
   "a": "Read each 4-bit group as one decimal digit: 29",
   "w": [
    "Subtract 0011 from each group",
    "Read it as one binary number, 41"
   ],
   "why": "BCD groups are decimal digits. Only then convert 29 to binary: 11101.",
   "src": "notes",
   "id": "a7.7z8e6r"
  },
  {
   "t": "mcq",
   "s": "a8",
   "q": "Which alphanumeric code can represent 256 characters?",
   "a": "EBCDIC",
   "w": [
    "ASCII",
    "BCDIC"
   ],
   "why": "256 = 2^8, so 8 bits, which is EBCDIC.",
   "src": "exam",
   "id": "a8.eychyy"
  },
  {
   "t": "mcq",
   "s": "a8",
   "q": "Which code is 7-bit and can encode 128 characters?",
   "a": "ASCII",
   "w": [
    "BCD Interchange Code",
    "EBCDIC"
   ],
   "why": "2^7 = 128. BCDIC is 6-bit and EBCDIC is 8-bit.",
   "src": "exam",
   "id": "a8.1n7ifyr"
  },
  {
   "t": "mcq",
   "s": "a8",
   "q": "Which statement about ASCII is correct?",
   "a": "Standard ASCII uses 7 bits",
   "w": [
    "ASCII uses 4 bits",
    "ASCII is a weighted code"
   ],
   "why": "7 bits give 128 characters. It is a character code, not a weighted numeric code.",
   "src": "exam",
   "id": "a8.14igjws"
  },
  {
   "t": "mcq",
   "s": "a8",
   "q": "Which statement about EBCDIC is correct?",
   "a": "It is an 8-bit character code",
   "w": [
    "It is a 4-bit decimal code",
    "It is a 7-bit code"
   ],
   "why": "EBCDIC is IBM's 8-bit code, giving 256 characters.",
   "src": "exam",
   "id": "a8.y46y53"
  },
  {
   "t": "mcq",
   "s": "a8",
   "q": "One of the following is not an output device of a computer:",
   "a": "Keyboard",
   "w": [
    "Printer",
    "Photocopier"
   ],
   "why": "A keyboard sends data in, so it is an input device. A printer produces output.",
   "src": "notes",
   "id": "a8.kgy9aj"
  },
  {
   "t": "mcq",
   "s": "a8",
   "q": "How many characters can a 6-bit code such as BCDIC represent?",
   "a": "64",
   "w": [
    "128",
    "256"
   ],
   "why": "2^6 = 64.",
   "src": "notes",
   "id": "a8.18foxaf"
  },
  {
   "t": "mcq",
   "s": "a8",
   "q": "Which code has gaps in its letter codes (between I and J, and between R and S)?",
   "a": "EBCDIC",
   "w": [
    "ASCII",
    "Gray code"
   ],
   "why": "EBCDIC letters are grouped C1-C9, D1-D9, E2-E9. In ASCII, A to Z run continuously.",
   "src": "notes",
   "id": "a8.1a4ovcp"
  },
  {
   "t": "mcq",
   "s": "a8",
   "q": "Why do alphanumeric codes need at least 36 characters?",
   "a": "10 digits plus 26 letters must all be represented",
   "w": [
    "36 is the largest value a byte can hold",
    "36 is the number of keys on every keyboard"
   ],
   "why": "A usable code must carry the digits 0 to 9 and the letters A to Z at minimum.",
   "src": "notes",
   "id": "a8.1jheyhb"
  },
  {
   "t": "cloze",
   "s": "a8",
   "q": "EBCDIC was created by _____ from BCDIC.",
   "a": "IBM",
   "alt": [],
   "w": [],
   "why": "",
   "src": "notes",
   "id": "a8.97b4zx"
  },
  {
   "t": "mcq",
   "s": "a9",
   "q": "A parity bit is:",
   "a": "Used for error checking",
   "w": [
    "Part of the data bits",
    "Always 0"
   ],
   "why": "It is an extra bit added so the total count of 1s follows the rule; it is not data.",
   "src": "exam",
   "id": "a9.l7bkp9"
  },
  {
   "t": "mcq",
   "s": "a9",
   "q": "An even-parity method makes the number of 1s:",
   "a": "Even, including the parity bit",
   "w": [
    "Even, excluding the parity bit",
    "Odd, including the parity bit"
   ],
   "why": "The count includes the parity bit; that is the whole point of choosing it.",
   "src": "exam",
   "id": "a9.1lb56tk"
  },
  {
   "t": "mcq",
   "s": "a9",
   "q": "Assign an odd-parity bit to 111001.",
   "a": "1111001",
   "w": [
    "0111001",
    "111101"
   ],
   "why": "111001 has four 1s (even). To make the total odd, add a 1: five 1s. 0111001 stays at four.",
   "src": "exam",
   "id": "a9.zjmugt"
  },
  {
   "t": "mcq",
   "s": "a9",
   "q": "What is the main purpose of a parity bit?",
   "a": "Error detection",
   "w": [
    "Data compression",
    "Changing the number base"
   ],
   "why": "It lets the receiver notice that the count of 1s is wrong.",
   "src": "exam",
   "id": "a9.1p457nk"
  },
  {
   "t": "mcq",
   "s": "a9",
   "q": "For even parity, the total number of 1s including the parity bit should be:",
   "a": "Even",
   "w": [
    "Odd",
    "Exactly one"
   ],
   "why": "Even parity means even total.",
   "src": "exam",
   "id": "a9.1vzg6lb"
  },
  {
   "t": "mcq",
   "s": "a9",
   "q": "The parity bit in digital information is used:",
   "a": "To check the validity of data and information",
   "w": [
    "For BITE programs",
    "To check the status of the system"
   ],
   "why": "It checks the data that was sent, not the state of the equipment.",
   "src": "notes",
   "id": "a9.1gcz8dp"
  },
  {
   "t": "mcq",
   "s": "a9",
   "q": "What parity bit makes 1010001 even parity?",
   "a": "1",
   "w": [
    "0",
    "Either, it makes no difference"
   ],
   "why": "1010001 has three 1s, so a 1 is needed to reach four. The word is 10100011.",
   "src": "notes",
   "id": "a9.1u5qaxh"
  },
  {
   "t": "mcq",
   "s": "a9",
   "q": "A word with a parity bit arrives with two bits flipped. What does a single parity check report?",
   "a": "Nothing wrong, because two flips keep the parity unchanged",
   "w": [
    "Exactly which two bits are wrong",
    "One error, in the MSB"
   ],
   "why": "Each flip changes the count of 1s by one, so two flips restore the original parity.",
   "src": "notes",
   "id": "a9.18lx5v3"
  },
  {
   "t": "mcq",
   "s": "a9",
   "q": "A parity check shows an error. What can the receiver conclude?",
   "a": "At least one bit changed, location unknown",
   "w": [
    "Exactly one bit changed, and it is the parity bit",
    "The error can be corrected automatically"
   ],
   "why": "Parity only says the rule is broken. Correction needs more code, such as Hamming.",
   "src": "notes",
   "id": "a9.fq7hgs"
  },
  {
   "t": "recall",
   "s": "a9",
   "q": "Gates used to build parity generators and checkers",
   "a": "XOR and XNOR",
   "w": [],
   "why": "",
   "src": "notes",
   "id": "a9.78hqqi"
  },
  {
   "t": "mcq",
   "s": "g1",
   "q": "In a positive-logic system, high voltage/current means:",
   "a": "Logic 1",
   "w": [
    "Logic 0",
    "An AND gate"
   ],
   "why": "Positive logic maps high to 1 and low to 0.",
   "src": "exam",
   "id": "g1.1id8l05"
  },
  {
   "t": "mcq",
   "s": "g1",
   "q": "In negative logic, which level represents logic 1?",
   "a": "Lower voltage/current",
   "w": [
    "Higher voltage/current",
    "Either level always represents 1"
   ],
   "why": "Negative logic is the opposite mapping: low = 1, high = 0.",
   "src": "exam",
   "id": "g1.jvvoa5"
  },
  {
   "t": "mcq",
   "s": "g1",
   "q": "In positive logic, the usual mapping is:",
   "a": "High = 1, low = 0",
   "w": [
    "High = 0, low = 1",
    "High = 1, low = 1"
   ],
   "why": "That is the definition of positive logic.",
   "src": "exam",
   "id": "g1.1hqrr9l"
  },
  {
   "t": "mcq",
   "s": "g1",
   "q": "In negative logic, the usual mapping is:",
   "a": "High = 0, low = 1",
   "w": [
    "High = 1, low = 0",
    "High = 0, low = 0"
   ],
   "why": "Negative logic swaps the positive-logic mapping.",
   "src": "exam",
   "id": "g1.12ew56x"
  },
  {
   "t": "mcq",
   "s": "g1",
   "q": "A truth table is used to:",
   "a": "Show outputs for every input combination",
   "w": [
    "Measure power only",
    "List IC pin numbers"
   ],
   "why": "It lists the output for every possible combination of inputs.",
   "src": "exam",
   "id": "g1.v3gu20"
  },
  {
   "t": "mcq",
   "s": "g1",
   "q": "How many rows are required in a truth table with three inputs?",
   "a": "8",
   "w": [
    "6",
    "9"
   ],
   "why": "2^3 = 8.",
   "src": "exam",
   "id": "g1.hsuttv"
  },
  {
   "t": "mcq",
   "s": "g1",
   "q": "When the voltage that represents logic 1 is less than the voltage that represents logic 0, the logic being used is:",
   "a": "Negative",
   "w": [
    "Positive",
    "Either positive or negative"
   ],
   "why": "Low voltage = 1 and high voltage = 0 is negative logic.",
   "src": "notes",
   "id": "g1.cldeoe"
  },
  {
   "t": "mcq",
   "s": "g1",
   "q": "A truth table for an OR gate with two inputs has how many rows?",
   "a": "4",
   "w": [
    "2",
    "8"
   ],
   "why": "2^2 = 4 input combinations.",
   "src": "notes",
   "id": "g1.14ki8zh"
  },
  {
   "t": "mcq",
   "s": "g1",
   "q": "What are the usual nominal voltage levels of a logic gate?",
   "a": "About 0 V for low and about +5 V for high",
   "w": [
    "About +5 V for low and 0 V for high in positive logic",
    "Any voltage between 0 V and +5 V"
   ],
   "why": "Only two nominal levels exist. +5 V as low would be negative logic.",
   "src": "notes",
   "id": "g1.iakmy5"
  },
  {
   "t": "mcq",
   "s": "g1",
   "q": "Why is there always a small delay between a gate's input change and its output?",
   "a": "Real gate circuits take time to switch, called propagation delay",
   "w": [
    "Because logic gates have a timer inside",
    "Because the truth table needs time to evaluate"
   ],
   "why": "Even a NOT gate lags its input slightly. This delay is a performance parameter of ICs.",
   "src": "notes",
   "id": "g1.14hvdwq"
  },
  {
   "t": "mcq",
   "s": "g1",
   "q": "Which phrase best describes what every logic gate does?",
   "a": "Applies one fixed rule to its input voltages and outputs high or low",
   "w": [
    "Stores a bit of data",
    "Converts analogue signals to digital"
   ],
   "why": "A gate is a tiny referee: fixed rule, two possible answers.",
   "src": "notes",
   "id": "g1.em8eah"
  },
  {
   "t": "cloze",
   "s": "g1",
   "q": "In a truth table with n inputs there are 2^_____ rows.",
   "a": "n",
   "alt": [],
   "w": [],
   "why": "",
   "src": "notes",
   "id": "g1.h1i8z9"
  },
  {
   "t": "mcq",
   "s": "g2",
   "q": "For a two-input system, which gate outputs 1 only when both inputs are 1?",
   "a": "AND",
   "w": [
    "OR",
    "NOR"
   ],
   "why": "Both inputs 1 is the AND rule. NOR gives 1 only if both are 0.",
   "src": "exam",
   "id": "g2.15u0vsi"
  },
  {
   "t": "mcq",
   "s": "g2",
   "q": "Which gate is represented by a triangle with a small circle at its output?",
   "a": "NOT",
   "w": [
    "AND",
    "OR"
   ],
   "why": "Triangle means buffer or amplifier shape; the small circle means inversion, so the combination is NOT.",
   "src": "exam",
   "id": "g2.1fjcb7f"
  },
  {
   "t": "mcq",
   "s": "g2",
   "q": "Which Boolean expression correctly shows the AND operation?",
   "a": "Y = A * B",
   "w": [
    "Y = A + B",
    "Y = A - B"
   ],
   "why": "AND is logical multiplication. + is OR and there is no minus in Boolean algebra.",
   "src": "exam",
   "id": "g2.1eowtx9"
  },
  {
   "t": "mcq",
   "s": "g2",
   "q": "Which expression represents ORing inputs A, B, and C?",
   "a": "A + B + C",
   "w": [
    "A * B * C",
    "A + B * C"
   ],
   "why": "OR is the + sign. A + B * C would AND B and C first.",
   "src": "exam",
   "id": "g2.12pqtab"
  },
  {
   "t": "mcq",
   "s": "g2",
   "q": "When does an AND gate output HIGH?",
   "a": "When all inputs are high",
   "w": [
    "When any input is high",
    "When all inputs are low"
   ],
   "why": "AND needs every input high.",
   "src": "exam",
   "id": "g2.jr4pjb"
  },
  {
   "t": "mcq",
   "s": "g2",
   "q": "What gate does the Boolean expression F = A.B.C represent?",
   "a": "AND",
   "w": [
    "OR",
    "NOT"
   ],
   "why": "Dots mean multiplication, which is AND.",
   "src": "notes",
   "id": "g2.1pdccaw"
  },
  {
   "t": "mcq",
   "s": "g2",
   "q": "What type of gate requires two positive voltages to operate?",
   "a": "AND",
   "w": [
    "OR",
    "NOT"
   ],
   "why": "Both inputs must be high at the same time for the AND output to go high; OR needs only one.",
   "src": "notes",
   "id": "g2.1447yof"
  },
  {
   "t": "mcq",
   "s": "g2",
   "q": "A NOT gate produces an output that is:",
   "a": "The complement of the input",
   "w": [
    "The same as the input",
    "The sum of the inputs"
   ],
   "why": "A NOT gate inverts. A buffer would give the same as the input.",
   "src": "notes",
   "id": "g2.1flnyfd"
  },
  {
   "t": "mcq",
   "s": "g2",
   "q": "The output of an AND gate is 1 if:",
   "a": "All inputs are 1",
   "w": [
    "Any input is 1",
    "All inputs are 0"
   ],
   "why": "AND is 1 only when every input is 1.",
   "src": "notes",
   "id": "g2.1v90bxm"
  },
  {
   "t": "mcq",
   "s": "g2",
   "q": "What is the output of A*B' if A = 1 and B = 0?",
   "a": "1",
   "w": [
    "0",
    "Undefined"
   ],
   "why": "B' = 1, so A x B' = 1 x 1 = 1.",
   "src": "notes",
   "id": "g2.qcth9z"
  },
  {
   "t": "mcq",
   "s": "g2",
   "q": "How does an AND gate work as an enable gate?",
   "a": "Y = Data x Enable: Y follows Data when Enable = 1 and stays 0 when Enable = 0",
   "w": [
    "Y goes high whenever either input is high",
    "Y is always the inverse of the Data input"
   ],
   "why": "Enable = 0 forces the output low whatever Data does. That blocks (inhibits) the data.",
   "src": "notes",
   "id": "g2.17alj0a"
  },
  {
   "t": "mcq",
   "s": "g2",
   "q": "What is the purpose of a buffer?",
   "a": "Same logic level, but extra current drive and regularized levels",
   "w": [
    "Invert the signal",
    "Add two binary numbers"
   ],
   "why": "A buffer does not change the logic state; it only strengthens the signal.",
   "src": "notes",
   "id": "g2.rr6b9z"
  },
  {
   "t": "mcq",
   "s": "g2",
   "q": "Where is an OR gate used as an event detector?",
   "a": "Raising one warning when over-temperature OR over-pressure goes high",
   "w": [
    "Blocking data through a channel",
    "Converting analogue to digital"
   ],
   "why": "Any one fault input going high makes the output high.",
   "src": "notes",
   "id": "g2.71d6d8"
  },
  {
   "t": "recall",
   "s": "g2",
   "q": "Series and parallel switch picture for AND and OR",
   "a": "AND = series (both on), OR = parallel (either on)",
   "w": [],
   "why": "",
   "src": "notes",
   "id": "g2.dpb775"
  },
  {
   "t": "mcq",
   "s": "g3",
   "q": "Which is a derived logic gate?",
   "a": "NOR",
   "w": [
    "NOT",
    "AND"
   ],
   "why": "AND, OR and NOT are the basic gates. NOR (OR + NOT) is derived.",
   "src": "exam",
   "id": "g3.zkm20i"
  },
  {
   "t": "mcq",
   "s": "g3",
   "q": "For a three-input NOR gate, how many input combinations produce a HIGH output?",
   "a": "1",
   "w": [
    "7",
    "4"
   ],
   "why": "NOR is high only if all inputs are low, which is one combination (000) out of 8.",
   "src": "exam",
   "id": "g3.f3gi78"
  },
  {
   "t": "mcq",
   "s": "g3",
   "q": "A two-input OR gate with an inverted output is a:",
   "a": "NOR gate",
   "w": [
    "OR gate",
    "XOR gate"
   ],
   "why": "OR followed by NOT is NOR.",
   "src": "exam",
   "id": "g3.fhtfc"
  },
  {
   "t": "mcq",
   "s": "g3",
   "q": "The symbol has an OR shape and an inverted output. Which gate is it?",
   "a": "NOR",
   "w": [
    "OR",
    "Exclusive-OR"
   ],
   "why": "The circle on the output means inversion, so OR becomes NOR.",
   "src": "exam",
   "id": "g3.1imlkvh"
  },
  {
   "t": "mcq",
   "s": "g3",
   "q": "A truth table with outputs 1, 1, 1, 0 for inputs 00, 01, 10, 11 represents:",
   "a": "NAND",
   "w": [
    "AND",
    "OR"
   ],
   "why": "Output is 0 only when both inputs are 1, which is NAND. OR would give 0, 1, 1, 1.",
   "src": "exam",
   "id": "g3.1trwcn0"
  },
  {
   "t": "mcq",
   "s": "g3",
   "q": "Which gate is a universal gate?",
   "a": "NAND",
   "w": [
    "AND",
    "OR"
   ],
   "why": "NAND alone can build NOT, AND and OR.",
   "src": "exam",
   "id": "g3.si8qp9"
  },
  {
   "t": "mcq",
   "s": "g3",
   "q": "Which pair consists of universal gates?",
   "a": "NAND and NOR",
   "w": [
    "AND and OR",
    "XOR and XNOR"
   ],
   "why": "NAND and NOR are the two universal gates.",
   "src": "exam",
   "id": "g3.1wlkpif"
  },
  {
   "t": "mcq",
   "s": "g3",
   "q": "What type of gate is an OR gate with both inverted inputs and inverted output?",
   "a": "AND gate",
   "w": [
    "NOR gate",
    "NAND gate"
   ],
   "why": "OR with inverted inputs gives A' + B', which equals (AB)', a NAND. Inverting that output gives AB, an AND.",
   "src": "notes",
   "id": "g3.pi89w3"
  },
  {
   "t": "mcq",
   "s": "g3",
   "q": "One of the following gates is not a universal gate:",
   "a": "EX-OR gate",
   "w": [
    "NAND gate",
    "NOR gate"
   ],
   "why": "EX-OR cannot make NOT, AND and OR on its own. Only NAND and NOR can.",
   "src": "notes",
   "id": "g3.1u3gohv"
  },
  {
   "t": "mcq",
   "s": "g3",
   "q": "Adding inverters to the two inputs of an AND gate makes a:",
   "a": "NOR gate",
   "w": [
    "OR gate",
    "NAND gate"
   ],
   "why": "A'B' = (A + B)' by De Morgan, which is NOR.",
   "src": "notes",
   "id": "g3.2sx068"
  },
  {
   "t": "mcq",
   "s": "g3",
   "q": "A NAND gate is a combination of:",
   "a": "NOT and AND gates",
   "w": [
    "NOT and OR gates",
    "NOT and XOR gates"
   ],
   "why": "NAND = NOT-AND. NOR = NOT-OR.",
   "src": "notes",
   "id": "g3.typ304"
  },
  {
   "t": "mcq",
   "s": "g3",
   "q": "Which of the following gates can be used to build all other logic gates?",
   "a": "NAND",
   "w": [
    "XOR",
    "OR"
   ],
   "why": "NAND is universal; OR and XOR are not.",
   "src": "notes",
   "id": "g3.1v4tciw"
  },
  {
   "t": "mcq",
   "s": "g3",
   "q": "How do you make a NOT gate from a two-input NAND?",
   "a": "Tie both inputs together",
   "w": [
    "Leave one input floating",
    "Feed one input with logic 0"
   ],
   "why": "(A.A)' = A', so a NAND with joined inputs inverts.",
   "src": "notes",
   "id": "g3.o2ogzs"
  },
  {
   "t": "mcq",
   "s": "g3",
   "q": "When will a two-input NAND gate produce logic 0?",
   "a": "Only when both inputs are 1",
   "w": [
    "When either input is 1",
    "Only when both inputs are 0"
   ],
   "why": "NAND is an inverted AND: AND is 1 only when both are 1, so NAND is 0 only then.",
   "src": "notes",
   "id": "g3.zpyfhg"
  },
  {
   "t": "mcq",
   "s": "g4",
   "q": "An OR-shaped gate symbol with an extra curved input line and no output bubble represents:",
   "a": "EX-OR",
   "w": [
    "EX-NOR",
    "NOR"
   ],
   "why": "The extra curve on the input side means exclusive; no output bubble means no inversion, so EX-OR.",
   "src": "exam",
   "id": "g4.1m9upsr"
  },
  {
   "t": "mcq",
   "s": "g4",
   "q": "When an XNOR gate output is LOW, its inputs are:",
   "a": "Different",
   "w": [
    "Equal",
    "Both necessarily high"
   ],
   "why": "XNOR is 1 when the inputs are equal, so low means they differ.",
   "src": "exam",
   "id": "g4.c7aep9"
  },
  {
   "t": "mcq",
   "s": "g4",
   "q": "Which gate has an output of 1 if only one of the inputs is 1?",
   "a": "XOR",
   "w": [
    "AND",
    "OR"
   ],
   "why": "XOR is 1 when exactly one input is 1; OR also gives 1 for 1 and 1.",
   "src": "notes",
   "id": "g4.1v3ci85"
  },
  {
   "t": "mcq",
   "s": "g4",
   "q": "Which gate is often called an equality detector?",
   "a": "XNOR",
   "w": [
    "XOR",
    "NAND"
   ],
   "why": "XNOR gives 1 when inputs match.",
   "src": "notes",
   "id": "g4.1r2mof6"
  },
  {
   "t": "mcq",
   "s": "g4",
   "q": "Which gates are used in parity generator and checker units?",
   "a": "XOR and XNOR",
   "w": [
    "AND and OR",
    "NAND and NOR"
   ],
   "why": "XOR gives 1 when the count of 1s is odd, so chaining it computes parity.",
   "src": "notes",
   "id": "g4.oruxto"
  },
  {
   "t": "mcq",
   "s": "g4",
   "q": "What is the output of a two-input XOR gate when both inputs are 1?",
   "a": "0",
   "w": [
    "1",
    "Undefined"
   ],
   "why": "Same inputs give 0. That is how XOR differs from OR.",
   "src": "notes",
   "id": "g4.wgqnxy"
  },
  {
   "t": "mcq",
   "s": "g4",
   "q": "In a half adder, which gate gives the sum bit?",
   "a": "XOR",
   "w": [
    "AND",
    "NOR"
   ],
   "why": "1 + 1 = sum 0, carry 1: sum is XOR, carry is AND.",
   "src": "notes",
   "id": "g4.x2pnle"
  },
  {
   "t": "mcq",
   "s": "g5",
   "q": "What is the third state of a tri-state logic gate or buffer?",
   "a": "High impedance",
   "w": [
    "Logic 1",
    "Logic 0"
   ],
   "why": "Besides 0 and 1 the output can be effectively disconnected (Hi-Z).",
   "src": "exam",
   "id": "g5.1uyf554"
  },
  {
   "t": "mcq",
   "s": "g5",
   "q": "What is the disabled output state of a tri-state buffer?",
   "a": "High impedance",
   "w": [
    "Logic 0",
    "The inverse of the input"
   ],
   "why": "Disabled means the output floats, so it neither drives high nor low.",
   "src": "exam",
   "id": "g5.1m4kt6a"
  },
  {
   "t": "mcq",
   "s": "g5",
   "q": "Which of the following is false about a tri-state logic gate?",
   "a": "It doesn't allow multiple circuits to share the same output line",
   "w": [
    "It has three output states",
    "Hi-Z effectively removes the device's influence from the rest of the circuit"
   ],
   "why": "The whole point of Hi-Z is to let multiple circuits share a line.",
   "src": "notes",
   "id": "g5.qht5v3"
  },
  {
   "t": "mcq",
   "s": "g5",
   "q": "Why can many tri-state outputs be connected to the same line?",
   "a": "Only one drives at a time; the others float in Hi-Z and do not fight it",
   "w": [
    "They all output the same logic level",
    "Each one is limited to logic 0"
   ],
   "why": "Two active outputs at different levels would clash. Hi-Z outputs are effectively disconnected.",
   "src": "notes",
   "id": "g5.qktetk"
  },
  {
   "t": "mcq",
   "s": "g5",
   "q": "Hi-Z differs from logic 0 because:",
   "a": "Logic 0 actively pulls the line low; Hi-Z does nothing at all",
   "w": [
    "Hi-Z is a higher voltage than logic 1",
    "They are the same thing"
   ],
   "why": "A low output sinks current. A floating output does not drive at all.",
   "src": "notes",
   "id": "g5.1rnw2o9"
  },
  {
   "t": "recall",
   "s": "g5",
   "q": "Three tri-state output modes",
   "a": "sinking (low), sourcing (high), floating (Hi-Z)",
   "w": [],
   "why": "",
   "src": "notes",
   "id": "g5.1k03p16"
  },
  {
   "t": "mcq",
   "s": "b1",
   "q": "What is A + A'?",
   "a": "1",
   "w": [
    "0",
    "A"
   ],
   "why": "One of A and not-A is always 1, so the OR is always 1.",
   "src": "exam",
   "id": "b1.1tz5j8s"
  },
  {
   "t": "mcq",
   "s": "b1",
   "q": "What is A * A'?",
   "a": "0",
   "w": [
    "1",
    "A"
   ],
   "why": "A and not-A can never both be 1, so the AND is always 0.",
   "src": "exam",
   "id": "b1.1uv6za5"
  },
  {
   "t": "mcq",
   "s": "b1",
   "q": "What is A * A?",
   "a": "A",
   "w": [
    "0",
    "1"
   ],
   "why": "Repeating an AND input changes nothing.",
   "src": "exam",
   "id": "b1.1j8h2g8"
  },
  {
   "t": "mcq",
   "s": "b1",
   "q": "What is the Boolean result of A + A'?",
   "a": "1",
   "w": [
    "A",
    "0"
   ],
   "why": "OR of a variable and its complement is always 1.",
   "src": "exam",
   "id": "b1.1fbw72f"
  },
  {
   "t": "mcq",
   "s": "b1",
   "q": "Which is the correct Boolean identity?",
   "a": "A(A + B) = A",
   "w": [
    "A(A + B) = AB",
    "A + AB = B"
   ],
   "why": "Expand: AA + AB = A + AB = A (absorption). If A = 0 both sides are 0; if A = 1 both are 1.",
   "src": "exam",
   "id": "b1.1g6q1s4"
  },
  {
   "t": "mcq",
   "s": "b1",
   "q": "Simplify A*A+A:",
   "a": "A",
   "w": [
    "1",
    "A*B"
   ],
   "why": "A.A = A, then A + A = A.",
   "src": "notes",
   "id": "b1.xg7a5h"
  },
  {
   "t": "mcq",
   "s": "b1",
   "q": "Simplify A + A'B:",
   "a": "A + B",
   "w": [
    "A",
    "A'B"
   ],
   "why": "If A = 1 the result is 1; if A = 0 it reduces to B. That is A + B (rule 11).",
   "src": "notes",
   "id": "b1.18b9ntj"
  },
  {
   "t": "mcq",
   "s": "b1",
   "q": "A + AB equals:",
   "a": "A",
   "w": [
    "B",
    "AB"
   ],
   "why": "If A = 1 the whole thing is 1; if A = 0 both terms vanish. AB is absorbed.",
   "src": "notes",
   "id": "b1.25bzg2"
  },
  {
   "t": "mcq",
   "s": "b1",
   "q": "In Boolean algebra 1 + 1 equals:",
   "a": "1",
   "w": [
    "2",
    "10"
   ],
   "why": "OR of two 1s is 1. Boolean algebra has only two values.",
   "src": "notes",
   "id": "b1.1p5ug07"
  },
  {
   "t": "mcq",
   "s": "b1",
   "q": "A sum term A + B' + C equals 0 only when:",
   "a": "Every literal is 0",
   "w": [
    "Any literal is 0",
    "Every literal is 1"
   ],
   "why": "OR is 0 only if no input is 1.",
   "src": "notes",
   "id": "b1.1igx4ea"
  },
  {
   "t": "mcq",
   "s": "b1",
   "q": "A product term ABC' equals 1 only when:",
   "a": "A = 1, B = 1 and C = 0",
   "w": [
    "Any literal is 1",
    "A = 0, B = 0 and C = 1"
   ],
   "why": "AND is 1 only if every literal is 1, and C' is 1 when C = 0.",
   "src": "notes",
   "id": "b1.1h0s8p1"
  },
  {
   "t": "mcq",
   "s": "b1",
   "q": "Which Boolean statement is false?",
   "a": "A + BC = (A + B)C",
   "w": [
    "A + BC = (A + B)(A + C)",
    "A + A = A"
   ],
   "why": "The distributive law the other way round is (A+B)(A+C) = A+BC. Do not treat it like school algebra.",
   "src": "notes",
   "id": "b1.5dxzjz"
  },
  {
   "t": "mcq",
   "s": "b2",
   "q": "A and B feed an AND gate; C goes through a NOT; both outputs feed an OR gate. The output Y is:",
   "a": "AB + C'",
   "w": [
    "(A + B)C'",
    "A'B' + C"
   ],
   "why": "AND gives AB, NOT gives C', OR joins them with +.",
   "src": "notes",
   "id": "b2.dqiyko"
  },
  {
   "t": "mcq",
   "s": "b2",
   "q": "For Y = AB + C', what is Y when A = 1, B = 1 and C = 1?",
   "a": "1",
   "w": [
    "0",
    "Undefined"
   ],
   "why": "AB = 1, so the OR is already 1 whatever C' is.",
   "src": "notes",
   "id": "b2.19k6b2j"
  },
  {
   "t": "mcq",
   "s": "b2",
   "q": "For Y = AB + C', what is Y when A = 0, B = 1 and C = 1?",
   "a": "0",
   "w": [
    "1",
    "Undefined"
   ],
   "why": "AB = 0 and C' = 0, so both OR inputs are 0.",
   "src": "notes",
   "id": "b2.ud2msk"
  },
  {
   "t": "mcq",
   "s": "b2",
   "q": "How many rows does the truth table of Y = AB + C' have?",
   "a": "8",
   "w": [
    "6",
    "3"
   ],
   "why": "Three inputs give 2^3 = 8 rows.",
   "src": "notes",
   "id": "b2.mbb8ms"
  },
  {
   "t": "mcq",
   "s": "b2",
   "q": "When writing the expression for a circuit you should begin at:",
   "a": "The leftmost inputs and work toward the output",
   "w": [
    "The output and work back to the inputs",
    "The gate with the most inputs"
   ],
   "why": "Each gate's output becomes the next gate's input, so go left to right.",
   "src": "notes",
   "id": "b2.1hn3ggs"
  },
  {
   "t": "mcq",
   "s": "b2",
   "q": "In AB + C', which operation happens first when there are no brackets?",
   "a": "AND (AB)",
   "w": [
    "OR",
    "NOT of the whole thing"
   ],
   "why": "AND binds tighter than OR, like multiplication before addition.",
   "src": "notes",
   "id": "b2.1e8boqo"
  },
  {
   "t": "mcq",
   "s": "b3",
   "q": "By De Morgan's theorem, (AB)' equals:",
   "a": "A' + B'",
   "w": [
    "A'B'",
    "A + B"
   ],
   "why": "Break the bar and change the sign: AND becomes OR, each variable gets its own bar.",
   "src": "notes",
   "id": "b3.3l6jih"
  },
  {
   "t": "mcq",
   "s": "b3",
   "q": "By De Morgan's theorem, (A + B)' equals:",
   "a": "A'B'",
   "w": [
    "A' + B'",
    "AB"
   ],
   "why": "Break the bar, OR becomes AND.",
   "src": "notes",
   "id": "b3.ioiau8"
  },
  {
   "t": "mcq",
   "s": "b3",
   "q": "(A + BC)' equals:",
   "a": "A'(B' + C')",
   "w": [
    "A'B' + C'",
    "A' + B'C'"
   ],
   "why": "Break the long bar first: A' . (BC)', then break the second bar: (BC)' = B' + C'.",
   "src": "notes",
   "id": "b3.1mrgmzl"
  },
  {
   "t": "mcq",
   "s": "b3",
   "q": "A NAND gate is equivalent to:",
   "a": "An OR gate with inverted inputs",
   "w": [
    "An AND gate with inverted inputs",
    "An OR gate with an inverted output"
   ],
   "why": "(AB)' = A' + B'. An OR gate with an inverted output is a NOR.",
   "src": "notes",
   "id": "b3.66gn6q"
  },
  {
   "t": "mcq",
   "s": "b3",
   "q": "A NOR gate is equivalent to:",
   "a": "An AND gate with inverted inputs",
   "w": [
    "An OR gate with inverted inputs",
    "An AND gate with an inverted output"
   ],
   "why": "(A+B)' = A'B'. An AND with an inverted output is a NAND.",
   "src": "notes",
   "id": "b3.xyaeks"
  },
  {
   "t": "mcq",
   "s": "b3",
   "q": "A student writes (AB)' = A'B'. What went wrong?",
   "a": "The sign was not changed from AND to OR",
   "w": [
    "The bar should stay on the whole product",
    "Nothing; this is correct"
   ],
   "why": "Breaking the bar without changing the sign gives a different function.",
   "src": "notes",
   "id": "b3.1anf23z"
  },
  {
   "t": "cloze",
   "s": "b3",
   "q": "De Morgan: break the _____, change the sign.",
   "a": "bar",
   "alt": [],
   "w": [],
   "why": "",
   "src": "notes",
   "id": "b3.1mr7foz"
  },
  {
   "t": "mcq",
   "s": "b4",
   "q": "Simplify (X + Y)(X + Z).",
   "a": "X + YZ",
   "w": [
    "XY + Z",
    "XY + XZ"
   ],
   "why": "X + YZ is the distributive rule in reverse: (X+Y)(X+Z) = XX + XZ + XY + YZ = X + XZ + XY + YZ = X + YZ by absorption.",
   "src": "exam",
   "id": "b4.1f9vcq8"
  },
  {
   "t": "mcq",
   "s": "b4",
   "q": "What is the simplified value of A'B' + A'B + AB' + AB?",
   "a": "1",
   "w": [
    "A",
    "0"
   ],
   "why": "The four terms are every possible input combination, so one of them is always 1 and the OR is 1.",
   "src": "exam",
   "id": "b4.5flae6"
  },
  {
   "t": "mcq",
   "s": "b4",
   "q": "Simplify f = AB + A(B + C) + B(B + C).",
   "a": "B + AC",
   "w": [
    "AB + C",
    "B + C"
   ],
   "why": "Expand to AB + AB + AC + BB + BC; AB+AB = AB, BB = B, then B absorbs AB and BC.",
   "src": "notes",
   "id": "b4.70rrae"
  },
  {
   "t": "mcq",
   "s": "b4",
   "q": "After expanding f = AB + A(B + C) + B(B + C), which two rules take AB + AB and BB down?",
   "a": "A + A = A and A.A = A",
   "w": [
    "A + A' = 1 and A.A' = 0",
    "De Morgan's theorems"
   ],
   "why": "AB + AB = AB (rule 5) and BB = B (rule 7). Neither complement appears here.",
   "src": "notes",
   "id": "b4.1eak8ju"
  },
  {
   "t": "mcq",
   "s": "b4",
   "q": "Why simplify a Boolean expression before building the circuit?",
   "a": "Same behaviour with fewer gates: lower cost, space and power",
   "w": [
    "To make the truth table longer",
    "To convert it to octal"
   ],
   "why": "Same truth table, fewer parts to buy, power and fail.",
   "src": "notes",
   "id": "b4.xr9wad"
  },
  {
   "t": "mcq",
   "s": "b4",
   "q": "What is the first thing to do with f = A(B + C) + B(B + C)?",
   "a": "Remove the brackets by multiplying out",
   "w": [
    "Add 1 to every term",
    "Replace every AND by NAND"
   ],
   "why": "Without expanding, the absorption rules cannot see the repeated terms.",
   "src": "notes",
   "id": "b4.1cwaun6"
  },
  {
   "t": "mcq",
   "s": "b5",
   "q": "Why are K-map rows and columns labelled 00, 01, 11, 10 instead of 00, 01, 10, 11?",
   "a": "So neighbouring cells differ by only one variable",
   "w": [
    "To make the map easier to print",
    "Because binary counting is not allowed"
   ],
   "why": "A change in one variable between neighbours is what lets a group cancel that variable.",
   "src": "notes",
   "id": "b5.xsa9dx"
  },
  {
   "t": "mcq",
   "s": "b5",
   "q": "Which group size is not allowed on a K-map?",
   "a": "3 cells",
   "w": [
    "4 cells",
    "8 cells"
   ],
   "why": "Groups must be rectangles of 1, 2, 4, 8 or 16 cells.",
   "src": "notes",
   "id": "b5.1r3o8ag"
  },
  {
   "t": "mcq",
   "s": "b5",
   "q": "How many cells does a 4-variable K-map have?",
   "a": "16",
   "w": [
    "8",
    "4"
   ],
   "why": "2^4 = 16.",
   "src": "notes",
   "id": "b5.6c4ho7"
  },
  {
   "t": "mcq",
   "s": "b5",
   "q": "When you circle a group on a K-map, the variables that appear in the term are those that:",
   "a": "Stay constant across the group",
   "w": [
    "Change across the group",
    "Appear in every term of the map"
   ],
   "why": "Where a variable changes it appears as both X and X', which cancels.",
   "src": "notes",
   "id": "b5.weg3x3"
  },
  {
   "t": "mcq",
   "s": "b5",
   "q": "On a K-map for POS you group:",
   "a": "0s, giving sum terms",
   "w": [
    "1s, giving product terms",
    "Any cells, giving NAND terms"
   ],
   "why": "SOP groups 1s for product terms; POS groups 0s for sum terms.",
   "src": "notes",
   "id": "b5.hws9d"
  },
  {
   "t": "mcq",
   "s": "b5",
   "q": "The expression f = Sum m(2, 3, 6, 7, 12, 14) over ABCD simplifies to:",
   "a": "A'C + ABD'",
   "w": [
    "AC + A'BD",
    "A'C + ABD"
   ],
   "why": "m2, m3, m6, m7 form a block with A = 0, C = 1 constant: A'C. m12 and m14 touch across the edge: A, B and D' constant.",
   "src": "notes",
   "id": "b5.k70dz8"
  },
  {
   "t": "mcq",
   "s": "b5",
   "q": "Why can m12 and m14 on a 4-variable map be grouped together?",
   "a": "The left and right edges of the map touch, so they are neighbours",
   "w": [
    "Any two cells in the same row can be grouped",
    "They are diagonal neighbours"
   ],
   "why": "Wrapping is allowed; diagonals are not.",
   "src": "notes",
   "id": "b5.1n0jtvf"
  },
  {
   "t": "mcq",
   "s": "b5",
   "q": "Bigger groups on a K-map give:",
   "a": "Shorter terms, because more variables cancel",
   "w": [
    "Longer terms",
    "No change to the terms"
   ],
   "why": "Each doubling of the group cancels one more variable.",
   "src": "notes",
   "id": "b5.wgyqtl"
  },
  {
   "t": "mcq",
   "s": "b6",
   "q": "How many 2-input NAND gates are needed to build f = AB + CD?",
   "a": "3",
   "w": [
    "2",
    "4"
   ],
   "why": "One NAND for AB, one for CD, and one more to combine them.",
   "src": "notes",
   "id": "b6.jjk0g5"
  },
  {
   "t": "mcq",
   "s": "b6",
   "q": "An AND-OR network is equivalent to:",
   "a": "A NAND-NAND network",
   "w": [
    "A NOR-NOR network of the same size",
    "An XOR-XNOR network"
   ],
   "why": "The inversions cancel: ((AB)'.(CD)')' = AB + CD.",
   "src": "notes",
   "id": "b6.xx9gzj"
  },
  {
   "t": "mcq",
   "s": "b6",
   "q": "Why is NAND-only realization attractive for ICs?",
   "a": "Only one type of gate is needed, so circuits are cheaper and simpler to build",
   "w": [
    "NAND gates never use power",
    "It removes the need for truth tables"
   ],
   "why": "A single repeated gate makes layout and manufacture simpler.",
   "src": "notes",
   "id": "b6.1cvkok5"
  },
  {
   "t": "mcq",
   "s": "b6",
   "q": "Which theorem turns ((AB + CD)')' into ((AB)'.(CD)')'?",
   "a": "De Morgan's theorem",
   "w": [
    "Absorption",
    "The commutative law"
   ],
   "why": "(X + Y)' = X'.Y', applied to the inner part.",
   "src": "notes",
   "id": "b6.1769tdl"
  },
  {
   "t": "mcq",
   "s": "i1",
   "q": "Which logic family is associated with multiple-emitter transistors?",
   "a": "TTL",
   "w": [
    "CMOS",
    "RTL"
   ],
   "why": "The TTL input stage uses a multiple-emitter transistor.",
   "src": "exam",
   "id": "i1.1a4jb8k"
  },
  {
   "t": "mcq",
   "s": "i1",
   "q": "Which logic family is known for high speed and relatively high power use?",
   "a": "ECL",
   "w": [
    "TTL",
    "CMOS"
   ],
   "why": "ECL is the fastest family but pays with power. CMOS is the low-power one.",
   "src": "exam",
   "id": "i1.7mi0xg"
  },
  {
   "t": "mcq",
   "s": "i1",
   "q": "Which logic family is known for high speed but high power consumption?",
   "a": "ECL",
   "w": [
    "TTL",
    "CMOS"
   ],
   "why": "Fastest of all, the emitter-coupled pair draws a lot of current.",
   "src": "notes",
   "id": "i1.gscm61"
  },
  {
   "t": "mcq",
   "s": "i1",
   "q": "Schottky diodes are used in TTL gates to:",
   "a": "Improve switching speed",
   "w": [
    "Increase propagation delay",
    "Reduce power dissipation"
   ],
   "why": "The Schottky diode keeps the transistor out of saturation so it switches faster; power stays about the same.",
   "src": "notes",
   "id": "i1.nmc8zg"
  },
  {
   "t": "mcq",
   "s": "i1",
   "q": "What is the main drawback of ECL logic families?",
   "a": "High power consumption",
   "w": [
    "Low switching speed",
    "Poor noise immunity"
   ],
   "why": "ECL is the fastest family; it pays for speed with power.",
   "src": "notes",
   "id": "i1.ntow6y"
  },
  {
   "t": "mcq",
   "s": "i1",
   "q": "Which TTL sub-family uses high resistances to save power?",
   "a": "Low-power TTL (74L00)",
   "w": [
    "High-power TTL (74H00)",
    "Standard TTL (7400)"
   ],
   "why": "High resistances mean lower current, so lower power and slower speed.",
   "src": "notes",
   "id": "i1.8yvqzr"
  },
  {
   "t": "mcq",
   "s": "i1",
   "q": "The basic building block of the TTL family is the:",
   "a": "NAND gate",
   "w": [
    "XOR gate",
    "Buffer"
   ],
   "why": "A quad two-input NAND (7400) is the standard TTL chip.",
   "src": "notes",
   "id": "i1.1c0oyg7"
  },
  {
   "t": "mcq",
   "s": "i1",
   "q": "The 7400 and 4000 series are:",
   "a": "TTL and CMOS respectively",
   "w": [
    "CMOS and TTL respectively",
    "Both TTL"
   ],
   "why": "Standard TTL is the 7400 series; CMOS is the 4000 series.",
   "src": "notes",
   "id": "i1.1itatc4"
  },
  {
   "t": "cloze",
   "s": "i1",
   "q": "ECL speed is in the _____ range but it uses a lot of power.",
   "a": "gigahertz",
   "alt": [],
   "w": [],
   "why": "",
   "src": "notes",
   "id": "i1.h56sni"
  },
  {
   "t": "mcq",
   "s": "i2",
   "q": "Which logic family is commonly noted for low power consumption?",
   "a": "CMOS",
   "w": [
    "RTL",
    "ECL"
   ],
   "why": "CMOS draws almost no current at rest.",
   "src": "exam",
   "id": "i2.o1d5vs"
  },
  {
   "t": "mcq",
   "s": "i2",
   "q": "What does CMOS stand for?",
   "a": "Complementary Metal-Oxide Semiconductor",
   "w": [
    "Common Metal Output System",
    "Combined Modulated Oscillator Signal"
   ],
   "why": "Complementary describes the paired P-channel and N-channel transistors.",
   "src": "exam",
   "id": "i2.1bbawy4"
  },
  {
   "t": "mcq",
   "s": "i2",
   "q": "Which logic family consumes the least power?",
   "a": "CMOS",
   "w": [
    "TTL",
    "ECL"
   ],
   "why": "MOS draws significant current only while switching.",
   "src": "notes",
   "id": "i2.9uno5f"
  },
  {
   "t": "mcq",
   "s": "i2",
   "q": "Noise immunity is highest in:",
   "a": "CMOS gates",
   "w": [
    "TTL gates",
    "Schottky TTL gates"
   ],
   "why": "The notes rank MOS (CMOS) as better in noise immunity.",
   "src": "notes",
   "id": "i2.1x30gib"
  },
  {
   "t": "mcq",
   "s": "i2",
   "q": "Which characteristic is common to CMOS?",
   "a": "Low power consumption",
   "w": [
    "High power consumption",
    "Low noise immunity"
   ],
   "why": "One of its two complementary transistors is always off at rest.",
   "src": "notes",
   "id": "i2.1l4kay6"
  },
  {
   "t": "mcq",
   "s": "i2",
   "q": "Which logic family operates at the lowest voltage levels?",
   "a": "CMOS",
   "w": [
    "TTL",
    "ECL"
   ],
   "why": "CMOS can run from a +3 V supply; TTL needs a regulated 5 V.",
   "src": "notes",
   "id": "i2.18z5hqj"
  },
  {
   "t": "mcq",
   "s": "i2",
   "q": "Why is CMOS used in low-power battery circuits?",
   "a": "At rest one of its two complementary transistors is off, so almost no current flows",
   "w": [
    "It has the fastest switching of any family",
    "It needs no power supply"
   ],
   "why": "Power is drawn mainly during switching.",
   "src": "notes",
   "id": "i2.baicyx"
  },
  {
   "t": "mcq",
   "s": "i2",
   "q": "Why must a technician use anti-static precautions with CMOS ICs?",
   "a": "CMOS is more easily damaged by static electricity than TTL",
   "w": [
    "CMOS gives off static when it switches",
    "Static makes CMOS run faster"
   ],
   "why": "The thin MOS gate oxide is easily punctured by static discharge.",
   "src": "notes",
   "id": "i2.cze4bg"
  },
  {
   "t": "mcq",
   "s": "i2",
   "q": "Which pair is correct?",
   "a": "TTL is better in speed; CMOS is better in noise immunity",
   "w": [
    "TTL is better in power consumption; CMOS is better in speed",
    "TTL is better in noise immunity; CMOS is better in reliability"
   ],
   "why": "Bipolar wins on speed and reliability, MOS on power consumption and noise immunity.",
   "src": "notes",
   "id": "i2.1ojc9kb"
  },
  {
   "t": "mcq",
   "s": "i2",
   "q": "Which supply range is typical for a CMOS gate?",
   "a": "+3 V to +18 V",
   "w": [
    "Exactly +5 V",
    "+12 V to +24 V"
   ],
   "why": "CMOS runs on a wide single supply called VDD.",
   "src": "notes",
   "id": "i2.ochjh6"
  },
  {
   "t": "cloze",
   "s": "i2",
   "q": "CMOS logic 1 is _____ to 18 V and TTL logic 1 is 2.0 to 5 V.",
   "a": "3.0",
   "alt": [],
   "w": [],
   "why": "",
   "src": "notes",
   "id": "i2.jx19kj"
  },
  {
   "t": "mcq",
   "s": "i3",
   "q": "In an IC, fan-out refers to:",
   "a": "How much load can be connected to its output",
   "w": [
    "How much load can be connected to its input",
    "Its immunity to noise"
   ],
   "why": "Fan-out counts the loads (gate inputs) one output can drive.",
   "src": "exam",
   "id": "i3.taffoy"
  },
  {
   "t": "mcq",
   "s": "i3",
   "q": "How much load can be connected to the output of a digital circuit is described by:",
   "a": "Fan-out",
   "w": [
    "Noise immunity",
    "Power dissipation"
   ],
   "why": "That is the definition of fan-out.",
   "src": "exam",
   "id": "i3.1bs0ied"
  },
  {
   "t": "mcq",
   "s": "i3",
   "q": "What does fan-out indicate?",
   "a": "How much load can be connected to a circuit output",
   "w": [
    "The circuit's power dissipation",
    "The circuit's noise immunity"
   ],
   "why": "Same definition.",
   "src": "exam",
   "id": "i3.ptpizy"
  },
  {
   "t": "mcq",
   "s": "i3",
   "q": "What does fan-out describe?",
   "a": "Number of gate inputs an output can drive",
   "w": [
    "Number of inputs a gate can accept",
    "Switching speed"
   ],
   "why": "A number of inputs a gate can accept is the fan-in.",
   "src": "exam",
   "id": "i3.15lckc0"
  },
  {
   "t": "mcq",
   "s": "i3",
   "q": "The 'fan-in' of a gate is:",
   "a": "The maximum number of inputs the gate can have without being overloaded",
   "w": [
    "The maximum number of outputs that can be taken out of the gate",
    "The number of both inputs and outputs"
   ],
   "why": "Fan-in is about the gate's inputs.",
   "src": "notes",
   "id": "i3.1smeht5"
  },
  {
   "t": "mcq",
   "s": "i3",
   "q": "Propagation delay is the:",
   "a": "Time difference between input and output transitions",
   "w": [
    "Time a signal takes to propagate through the medium",
    "Delay in data transmission in CMOS"
   ],
   "why": "It is the time for the output to respond to an input change, a measure of speed.",
   "src": "notes",
   "id": "i3.s0w2tg"
  },
  {
   "t": "mcq",
   "s": "i3",
   "q": "Fan-out refers to:",
   "a": "The number of inputs a gate can drive",
   "w": [
    "The number of outputs from a single input",
    "The propagation delay of a gate"
   ],
   "why": "Fan-out is a loading limit.",
   "src": "notes",
   "id": "i3.18uczkc"
  },
  {
   "t": "mcq",
   "s": "i3",
   "q": "The maximum fan-out of a TTL gate is typically:",
   "a": "10",
   "w": [
    "20",
    "5"
   ],
   "why": "Standard TTL: IOH/IIH = 400 uA / 40 uA = 10 and IOL/IIL = 16 mA / 1.6 mA = 10.",
   "src": "notes",
   "id": "i3.1llub6b"
  },
  {
   "t": "mcq",
   "s": "i3",
   "q": "A TTL gate has VOH(min) = 2.4 V and VIH(min) = 2.0 V. What is the high-level noise margin?",
   "a": "0.4 V",
   "w": [
    "2.4 V",
    "0.8 V"
   ],
   "why": "VOH(min) - VIH(min) = 2.4 - 2.0 = 0.4 V.",
   "src": "notes",
   "id": "i3.1gzg8kt"
  },
  {
   "t": "mcq",
   "s": "i3",
   "q": "A TTL gate has VIL(max) = 0.8 V and VOL(max) = 0.4 V. What is the low-level noise margin?",
   "a": "0.4 V",
   "w": [
    "0.8 V",
    "1.2 V"
   ],
   "why": "VIL(max) - VOL(max) = 0.8 - 0.4 = 0.4 V.",
   "src": "notes",
   "id": "i3.qja9q7"
  },
  {
   "t": "mcq",
   "s": "i3",
   "q": "Power dissipation of a logic circuit is found from:",
   "a": "VCC x ICC",
   "w": [
    "VCC / ICC",
    "VCC + ICC"
   ],
   "why": "Power = supply voltage x supply current.",
   "src": "notes",
   "id": "i3.31z76n"
  },
  {
   "t": "mcq",
   "s": "i3",
   "q": "A 3-input gate has a fan-in of:",
   "a": "3",
   "w": [
    "1",
    "8"
   ],
   "why": "Fan-in is the number of inputs on the gate.",
   "src": "notes",
   "id": "i3.1k0gjm5"
  },
  {
   "t": "mcq",
   "s": "i3",
   "q": "Why can a device with low noise immunity not be used in an automobile?",
   "a": "It would misread levels in the electrically noisy environment",
   "w": [
    "It would use too much power",
    "It cannot be built as an IC"
   ],
   "why": "Noise immunity is sensitivity to environmental noise.",
   "src": "notes",
   "id": "i3.ot6c2h"
  },
  {
   "t": "recall",
   "s": "i3",
   "q": "Seven performance parameters of logic ICs",
   "a": "logic levels, propagation delay, power dissipation, noise immunity, fan-out, fan-in, noise margin",
   "w": [],
   "why": "",
   "src": "notes",
   "id": "i3.1jcorbl"
  },
  {
   "t": "mcq",
   "s": "i4",
   "q": "An IC containing 100 to 1,000 logic gates is classified as:",
   "a": "Large-scale IC",
   "w": [
    "Small-scale IC",
    "Medium-scale IC"
   ],
   "why": "LSI starts at about 100 gates. MSI is about 12 to 99.",
   "src": "exam",
   "id": "i4.3cgm1h"
  },
  {
   "t": "mcq",
   "s": "i4",
   "q": "Which IC package is most widely used, according to the exam question?",
   "a": "Dual-In-Line Package",
   "w": [
    "Flat pack",
    "TO5"
   ],
   "why": "A DIP has two parallel rows of pins, through-hole or in a socket.",
   "src": "exam",
   "id": "i4.d4288c"
  },
  {
   "t": "mcq",
   "s": "i4",
   "q": "ROM, RAM, and ALU are examples associated with which IC scale in the exam choices?",
   "a": "LSI",
   "w": [
    "SSI",
    "MSI"
   ],
   "why": "Memories and arithmetic units contain hundreds to thousands of gates.",
   "src": "exam",
   "id": "i4.1fx2zps"
  },
  {
   "t": "mcq",
   "s": "i4",
   "q": "Which packaging requires the chip to always be soldered in place?",
   "a": "Surface-mount packages",
   "w": [
    "DIP",
    "PGA"
   ],
   "why": "Surface-mount parts have no through-hole leads and cannot be socketed.",
   "src": "notes",
   "id": "i4.qbbpys"
  },
  {
   "t": "mcq",
   "s": "i4",
   "q": "Viewed from above, IC pin numbers increase:",
   "a": "Counter-clockwise starting from the notch or dot",
   "w": [
    "Clockwise starting from the notch or dot",
    "Left to right in rows"
   ],
   "why": "With the notch at the top, pin 1 is top-left; count down the left side and up the right.",
   "src": "notes",
   "id": "i4.17adl56"
  },
  {
   "t": "mcq",
   "s": "i4",
   "q": "A basic logic-gate chip such as a 7400 belongs to which integration scale?",
   "a": "SSI",
   "w": [
    "LSI",
    "VLSI"
   ],
   "why": "A 7400 holds only four gates.",
   "src": "notes",
   "id": "i4.14d2wry"
  },
  {
   "t": "mcq",
   "s": "i4",
   "q": "Which scale of integration comes between LSI and SLSI?",
   "a": "VLSI",
   "w": [
    "MSI",
    "ULSI"
   ],
   "why": "The order is SSI, MSI, LSI, VLSI, SLSI, ULSI.",
   "src": "notes",
   "id": "i4.1e55ot"
  },
  {
   "t": "mcq",
   "s": "i4",
   "q": "How many scales of integration does the module list?",
   "a": "Six",
   "w": [
    "Five",
    "Four"
   ],
   "why": "SSI, MSI, LSI, VLSI, SLSI and ULSI. The slide summary wrongly says five.",
   "src": "notes",
   "id": "i4.wbx4gv"
  },
  {
   "t": "mcq",
   "s": "i4",
   "q": "Which package is a through-hole can with leads through the board?",
   "a": "TO-5",
   "w": [
    "SOP",
    "Flat pack"
   ],
   "why": "TO-5 is the transistor-outline can; SOP and flat pack are surface mount.",
   "src": "notes",
   "id": "i4.1dt4tvh"
  },
  {
   "t": "recall",
   "s": "i4",
   "q": "How do you find pin 1 of an IC",
   "a": "look for the notch or dot; pin 1 is next to it, numbers go counter-clockwise from above",
   "w": [],
   "why": "",
   "src": "notes",
   "id": "i4.1y0wdxl"
  },
  {
   "t": "mcq",
   "s": "x1",
   "q": "A half-adder has:",
   "a": "2 inputs and 2 outputs",
   "w": [
    "1 input and 2 outputs",
    "3 inputs and 2 outputs"
   ],
   "why": "Inputs A and B; outputs sum and carry.",
   "src": "notes",
   "id": "x1.cll5xl"
  },
  {
   "t": "mcq",
   "s": "x1",
   "q": "A flip-flop is used for:",
   "a": "Storing a single bit of data",
   "w": [
    "Adding two binary numbers",
    "Multiplexing signals"
   ],
   "why": "It holds one bit until changed.",
   "src": "notes",
   "id": "x1.1xvr8jq"
  },
  {
   "t": "mcq",
   "s": "x1",
   "q": "Which device converts binary data to a decimal display?",
   "a": "Decoder",
   "w": [
    "Encoder",
    "Multiplexer"
   ],
   "why": "A decoder turns a binary code into one active output line.",
   "src": "notes",
   "id": "x1.1ar7hrn"
  },
  {
   "t": "mcq",
   "s": "x1",
   "q": "How many outputs does a 3-to-8 decoder have?",
   "a": "8",
   "w": [
    "3",
    "6"
   ],
   "why": "3 input lines give 2^3 = 8 combinations, one output each.",
   "src": "notes",
   "id": "x1.wjh6lp"
  },
  {
   "t": "mcq",
   "s": "x1",
   "q": "What is the purpose of a multiplexer?",
   "a": "Combine multiple signals into one",
   "w": [
    "Divide one signal into multiple signals",
    "Decode binary data"
   ],
   "why": "The select lines choose which input reaches the single output.",
   "src": "notes",
   "id": "x1.fk7wus"
  },
  {
   "t": "mcq",
   "s": "x1",
   "q": "A full adder differs from a half-adder because it:",
   "a": "Has a carry-in input",
   "w": [
    "Can subtract numbers",
    "Works with hexadecimal numbers"
   ],
   "why": "The extra carry input lets stages chain.",
   "src": "notes",
   "id": "x1.esbi55"
  },
  {
   "t": "mcq",
   "s": "x1",
   "q": "What is the main purpose of a shift register?",
   "a": "Both storing multiple bits and transferring data serially",
   "w": [
    "Storing multiple bits of data only",
    "Transferring data serially only"
   ],
   "why": "A register holds the bits, and shifting moves them along one place per clock.",
   "src": "notes",
   "id": "x1.qkn4jf"
  },
  {
   "t": "mcq",
   "s": "x1",
   "q": "How many flip-flops are required to build a 4-bit binary counter?",
   "a": "4",
   "w": [
    "2",
    "8"
   ],
   "why": "One flip-flop per bit.",
   "src": "notes",
   "id": "x1.d28n1z"
  },
  {
   "t": "mcq",
   "s": "x1",
   "q": "A 4-input multiplexer requires how many select lines?",
   "a": "2",
   "w": [
    "3",
    "4"
   ],
   "why": "n select lines pick from 2^n inputs; 2^2 = 4.",
   "src": "notes",
   "id": "x1.1xl78z3"
  },
  {
   "t": "mcq",
   "s": "x1",
   "q": "What type of counter resets automatically after reaching its maximum count?",
   "a": "Modulus counter",
   "w": [
    "Synchronous counter",
    "Ripple counter"
   ],
   "why": "A modulus-N counter returns to zero after N counts.",
   "src": "notes",
   "id": "x1.njix4s"
  }
 ],
 "meta": {}
});
