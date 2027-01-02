import { describe, it, expect } from "vitest";
import { payerPayment } from "./payerPayment";
import type { PaySource } from "./payerPayment";
import type { Me } from "../account/useMe";

const saved = [
  { kind: "venmo" as const, handle: "sample-payer" },
  { kind: "zelle" as const, handle: "(555) 010-0199" },
];
const me: Me = { firstName: "Sample", paymentMethods: saved, friends: [] };
const typedVenmo = [{ kind: "venmo", handle: "jo-pays" }];

describe("payerPayment", () => {
  it.each<{
    name: string;
    payerName: string | null;
    paySource: PaySource;
    me: Me | null;
    source: "saved" | "typed";
    methods: unknown;
    canSwitch: boolean;
  }>([
    {
      name: "uses the account's methods when the payer has the account's first name",
      payerName: " sample ",
      paySource: "auto",
      me,
      source: "saved",
      methods: saved,
      canSwitch: true,
    },
    {
      name: "uses the typed Venmo when someone else paid",
      payerName: "Jo",
      paySource: "auto",
      me,
      source: "typed",
      methods: typedVenmo,
      canSwitch: true,
    },
    {
      name: "uses the account's methods for another name once asked to",
      payerName: "Jo",
      paySource: "saved",
      me,
      source: "saved",
      methods: saved,
      canSwitch: true,
    },
    {
      name: "uses the typed Venmo for the account's own name once asked to",
      payerName: "Sample",
      paySource: "typed",
      me,
      source: "typed",
      methods: typedVenmo,
      canSwitch: true,
    },
    {
      name: "has only the typed Venmo when nobody is signed in",
      payerName: "Sample",
      paySource: "saved",
      me: null,
      source: "typed",
      methods: typedVenmo,
      canSwitch: false,
    },
    {
      name: "has only the typed Venmo when the account has nothing saved",
      payerName: "Sample",
      paySource: "auto",
      me: { firstName: "Sample", paymentMethods: [], friends: [] },
      source: "typed",
      methods: typedVenmo,
      canSwitch: false,
    },
    {
      name: "sends nothing while no payer is picked",
      payerName: null,
      paySource: "saved",
      me,
      source: "typed",
      methods: [],
      canSwitch: false,
    },
  ])("$name", ({ payerName, paySource, me: account, source, methods, canSwitch }) => {
    expect(payerPayment({ payerName, typedVenmo: "@jo-pays", paySource, me: account })).toEqual({
      source,
      methods,
      canSwitch,
    });
  });

  it("sends nothing for a typed handle that is not a Venmo handle", () => {
    const result = payerPayment({ payerName: "Jo", typedVenmo: "venmo.com/jo", paySource: "auto", me: null });
    expect(result.methods).toEqual([]);
  });
});
