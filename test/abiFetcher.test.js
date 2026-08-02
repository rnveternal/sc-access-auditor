import { test } from "node:test";
import assert from "node:assert/strict";
import { parseSourceCodeResponse } from "../src/utils/abiFetcher.js";

test("parses a verified contract response correctly", () => {
  const mockResponse = {
    status: "1",
    result: [
      {
        ContractName: "TestToken",
        ABI: JSON.stringify([{ type: "function", name: "owner" }]),
        SourceCode: "contract TestToken {}",
      },
    ],
  };

  const result = parseSourceCodeResponse(mockResponse);

  assert.equal(result.verified, true);
  assert.equal(result.contractName, "TestToken");
  assert.equal(result.abi.length, 1);
});

test("flags an unverified contract", () => {
  const mockResponse = {
    status: "1",
    result: [{ ContractName: "", ABI: "Contract source code not verified", SourceCode: "" }],
  };

  const result = parseSourceCodeResponse(mockResponse);

  assert.equal(result.verified, false);
  assert.equal(result.reason, "NOT_VERIFIED");
});

test("handles malformed ABI JSON without throwing", () => {
  const mockResponse = {
    status: "1",
    result: [{ ContractName: "Broken", ABI: "{not valid json", SourceCode: "" }],
  };

  const result = parseSourceCodeResponse(mockResponse);

  assert.equal(result.verified, false);
  assert.equal(result.reason, "MALFORMED_ABI");
});

test("treats a non-'1' status as not verified", () => {
  const result = parseSourceCodeResponse({ status: "0", result: [] });

  assert.equal(result.verified, false);
  assert.equal(result.reason, "NOT_VERIFIED");
});
