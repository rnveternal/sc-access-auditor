import { test } from "node:test";
import assert from "node:assert/strict";
import { detectProxy, slotToAddress } from "../src/core/proxyDetector.js";

const IMPLEMENTATION_SLOT =
  "0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bb";
const ADMIN_SLOT =
  "0xb53127684a568b3173ae13b9f8a6016e243e63b6e8ee1178d6a717850b5d610";
const BEACON_SLOT =
  "0xa3f0ad74e5423aebfd80d3ef4346578335a9a72aeaee59ff6cb3582b35133d5";

const IMPL_ADDR = "0x1111111111111111111111111111111111111111";
const ADMIN_ADDR = "0x2222222222222222222222222222222222222222";

function addressToSlotValue(address) {
  return "0x" + "0".repeat(24) + address.slice(2).toLowerCase();
}

function mockProvider(slotValues) {
  return {
    async getStorage(_address, slot) {
      return slotValues[slot] ?? "0x" + "0".repeat(64);
    },
  };
}

test("slotToAddress returns null for an empty/zero slot", () => {
  assert.equal(slotToAddress("0x" + "0".repeat(64)), null);
  assert.equal(slotToAddress(null), null);
});

test("slotToAddress extracts a checksummed address from a packed slot", () => {
  const slot = addressToSlotValue(IMPL_ADDR);
  assert.equal(slotToAddress(slot).toLowerCase(), IMPL_ADDR);
});

test("detects a transparent/UUPS proxy via implementation + admin slots", async () => {
  const provider = mockProvider({
    [IMPLEMENTATION_SLOT]: addressToSlotValue(IMPL_ADDR),
    [ADMIN_SLOT]: addressToSlotValue(ADMIN_ADDR),
  });

  const result = await detectProxy(provider, "0xanycontract");

  assert.equal(result.isProxy, true);
  assert.equal(result.standard, "EIP-1967 (Transparent/UUPS)");
  assert.equal(result.implementation.toLowerCase(), IMPL_ADDR);
  assert.equal(result.admin.toLowerCase(), ADMIN_ADDR);
});

test("detects a beacon proxy when only the beacon slot is set", async () => {
  const provider = mockProvider({
    [BEACON_SLOT]: addressToSlotValue(IMPL_ADDR),
  });

  const result = await detectProxy(provider, "0xanycontract");

  assert.equal(result.isProxy, true);
  assert.equal(result.standard, "EIP-1967 (Beacon)");
  assert.equal(result.beacon.toLowerCase(), IMPL_ADDR);
});

test("returns isProxy: false when no EIP-1967 slots are populated", async () => {
  const provider = mockProvider({});

  const result = await detectProxy(provider, "0xanycontract");

  assert.equal(result.isProxy, false);
  assert.equal(result.implementation, null);
});

test("degrades gracefully if the RPC doesn't support eth_getStorageAt", async () => {
  const provider = {
    async getStorage() {
      throw new Error("method not supported");
    },
  };

  const result = await detectProxy(provider, "0xanycontract");

  assert.equal(result.isProxy, false);
});
