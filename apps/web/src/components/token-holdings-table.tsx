const holdings = [
  { token: "USDC", value: "$420,000", share: "68%", risk: "Concentrated" },
  { token: "ETH", value: "$118,400", share: "19%", risk: "Normal" },
  { token: "ARB", value: "$51,200", share: "8%", risk: "Normal" },
  { token: "Unknown", value: "$29,500", share: "5%", risk: "Metadata missing" }
];

export function TokenHoldingsTable() {
  return (
    <section className="rounded-lg border border-line bg-panel p-5 shadow-soft dark:border-neutral-800 dark:bg-neutral-950">
      <h2 className="text-base font-semibold">Token exposure</h2>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[520px] text-left text-sm">
          <thead className="text-xs uppercase text-neutral-500">
            <tr>
              <th className="py-2">Token</th>
              <th className="py-2">Value</th>
              <th className="py-2">Share</th>
              <th className="py-2">Risk</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
            {holdings.map((holding) => (
              <tr key={holding.token}>
                <td className="py-3 font-medium">{holding.token}</td>
                <td className="py-3 tabular-nums">{holding.value}</td>
                <td className="py-3 tabular-nums">{holding.share}</td>
                <td className="py-3">{holding.risk}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

