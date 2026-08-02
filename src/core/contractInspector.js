/**
 * Basic contract inspection: confirms the address is a contract,
 * fetches raw bytecode for downstream heuristics.
 */
export async function inspectContract(provider, address) {
  const code = await provider.getCode(address);

  if (code === "0x") {
    return {
      address,
      isContract: false,
      bytecode: null,
    };
  }

  return {
    address,
    isContract: true,
    bytecode: code,
    bytecodeSize: (code.length - 2) / 2, // bytes
  };
}
