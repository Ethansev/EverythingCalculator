import { describe, it, expect } from "vitest";
import { payerPayment, paymentMethodKey } from "./payerPayment";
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
    expect(
      payerPayment({ payerName, typedVenmo: "@jo-pays", paySource, leftOff: [], me: account })
    ).toMatchObject({ source, methods, canSwitch });
  });

  it("offers every saved method as a choice and sends the ones left on", () => {
    const result = payerPayment({
      payerName: "Sample",
      typedVenmo: "",
      paySource: "auto",
      leftOff: [paymentMethodKey(saved[1])],
      me,
    });
    expect(result.methods).toEqual([saved[0]]);
    expect(result.choices).toEqual([
      { key: "venmo:sample-payer", method: saved[0], included: true },
      { key: "zelle:(555) 010-0199", method: saved[1], included: false },
    ]);
  });

  it("has no choices for a typed handle", () => {
    const result = payerPayment({
      payerName: "Jo",
      typedVenmo: "@jo-pays",
      paySource: "auto",
      leftOff: ["venmo:jo-pays"],
      me,
    });
    expect(result).toMatchObject({ methods: typedVenmo, choices: [] });
  });

  it("sends nothing for a typed handle that is not a Venmo handle", () => {
    const result = payerPayment({
      payerName: "Jo",
      typedVenmo: "venmo.com/jo",
      paySource: "auto",
      leftOff: [],
      me: null,
    });
    expect(result.methods).toEqual([]);
  });
});
