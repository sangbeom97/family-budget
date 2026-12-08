
type Props = {
  totalIncome: number;
  totalExpense: number;
  totalSaving: number;
  currentBalance: number;
  monthlyVariableBudget: number;
  remainingVariableBudget: number;
};

export default function SummaryCards({
  totalIncome,
  totalExpense,
  totalSaving,
  currentBalance,
  monthlyVariableBudget,
  remainingVariableBudget,
}: Props) {
  const cardClass = "bg-white border-[#eef0f3] text-[#292238]";
  const subTextClass = "text-[#81768c]";

  const cards = [
    {
      label: "총 수입",
      amount: totalIncome,
      color: "text-[#9145c9]",
    },
    {
      label: "총 지출",
      amount: totalExpense,
      color: "text-[#e45d94]",
    },
    {
      label: "총 저축",
      amount: totalSaving,
      color: "text-[#12b886]",
    },
    {
      label: "변동예산",
      amount: monthlyVariableBudget,
      color: "text-[#665675]",
    },
    {
      label: "남은 변동예산",
      amount: remainingVariableBudget,
      color: remainingVariableBudget >= 0
        ? "text-[#12b886]"
        : "text-[#e45d94]",
    },
  ];

  return (
    <section className="mb-5 grid grid-cols-2 gap-2.5 sm:mb-6 sm:gap-4 lg:grid-cols-3">
      {/* 핵심 잔액 */}
      <div
        className={`col-span-2 min-w-0 rounded-2xl border p-4 shadow-sm sm:p-6 lg:col-span-3 ${cardClass}`}
      >
        <p className={`mb-1.5 text-xs font-semibold sm:mb-2 sm:text-sm ${subTextClass}`}>
          실시간 잔액
        </p>
        <h2 className="whitespace-nowrap text-[clamp(1.55rem,7vw,2.25rem)] font-extrabold tracking-tight sm:text-4xl">
          ₩{currentBalance.toLocaleString()}
        </h2>
        <p className={`mt-1.5 text-[11px] sm:mt-2 sm:text-xs ${subTextClass}`}>
          선택한 기간 및 작성자 기준
        </p>
      </div>

      {/* 나머지 요약 카드 */}
      {cards.map((card) => (
        <div
          key={card.label}
          className={`min-w-0 rounded-2xl border p-3 shadow-sm transition-shadow hover:shadow-md sm:p-5 ${cardClass}`}
        >
          <p className={`mb-2 text-sm font-semibold ${subTextClass}`}>
            {card.label}
          </p>
          <p className={`whitespace-nowrap text-[clamp(0.88rem,4vw,1.25rem)] font-extrabold tracking-tight sm:text-xl ${card.color}`}>
            ₩{card.amount.toLocaleString()}
          </p>
        </div>
      ))}
    </section>
  );
}
