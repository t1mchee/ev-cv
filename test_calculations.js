// Test the economics calculations
const p1 = 1;
const t1 = 0.5;
const m = 100;
const p2 = 1;

// Fixed producer prices case (supply elasticity = 0)
const supplyElasticity = 0;
const demandElasticity = -1;

// With fixed producer prices, consumer bears all tax
// q1 = p1 + t1 = 1.5

console.log("Fixed Producer Prices Case:");
console.log("p1 (base price):", p1);
console.log("t1 (tax):", t1);
console.log("q1 (consumer price) should be:", p1 + t1, "= 1.5");
console.log("");

// Budget lines:
// Pre-tax: p1*x1 + p2*x2 = m => x1 + x2 = 100
//   When x1 = 0: x2 = 100
//   When x2 = 0: x1 = 100

// Post-tax: q1*x1 + p2*x2 = m => 1.5*x1 + x2 = 100
//   When x1 = 0: x2 = 100
//   When x2 = 0: x1 = 66.67

console.log("Budget Lines:");
console.log("Pre-tax: x1 + x2 = 100 (slope = -1)");
console.log("Post-tax: 1.5*x1 + x2 = 100 (slope = -1.5)");
console.log("Both have x2-intercept = 100");
