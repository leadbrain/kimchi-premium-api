// Standalone test — run with: npx tsx src/test-kimchi.ts
import { calculateKimchiPremium } from "./kimchi";

async function main() {
  console.log("Fetching kimchi premium data...\n");
  const result = await calculateKimchiPremium();
  console.log(JSON.stringify(result, null, 2));
}

main().catch(console.error);
