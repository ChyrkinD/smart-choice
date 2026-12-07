import { baseline } from "../src/baseline/index.ts";
import { describeScenario } from "./contract.ts";

describeScenario("baseline (no library)", baseline);
