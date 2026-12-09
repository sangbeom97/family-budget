"use client";

import React, { useMemo } from "react";
import ListView from "@/components/ListView";
import SummaryCards from "@/components/SummaryCards";
import CalendarView from "@/components/CalendarView";
import CategoryChart from "@/components/CategoryChart";
import TransactionForm from "@/components/TransactionForm";
import type { Category, GroupMember, Item } from "@/hooks/useGroupData";
import { getLocalMonthString } from "@/lib/dateUtils";
import {
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    Tooltip,
    Cell,
    CartesianGrid,
} from "recharts";

type CategoryTotal = { name: string; value: number };
type BudgetComparison = { name: string; 사용금액: number; 남은예산: number };
type MonthlySummary = {
    month: string;
    수입: number;
    지출: number;
    저축: number;
    저축률: number;
};
type TopCategory = { category: string; total: number };

type AccountViewProps = {
    categoryData: CategoryTotal[];
    yearlyCategoryData: CategoryTotal[];
    budgetCompareData: BudgetComparison[];
    handleFileUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
    selectedFileName: string;
    exportToExcel: () => void;
    periodFilteredItems: Item[];
    loadingItems: boolean;
    groupMembers: GroupMember[];
    selectedCreator: string;
    setSelectedCreator: (value: string) => void;
    deleteItem: (id: number) => void;
    startEdit: (item: Item) => void;
    monthlyData: MonthlySummary[];
    topCategories: TopCategory[];
    items: Item[];
    budgets: Record<string, string>;
    saveBudget: (category: string, value: string) => void;
    isRealExpense: (item: Item) => boolean;
    mainTab: string;
    filter: string;
    view: "year" | "list" | "calendar" | "budget";
    selectedYear: string;
    setSelectedYear: React.Dispatch<React.SetStateAction<string>>;
    selectedMonth: string;
    setSelectedMonth: (v: string) => void;
    startDate: string;
    setStartDate: (v: string) => void;
    endDate: string;
    setEndDate: (v: string) => void;
    search: string;
    setSearch: (v: string) => void;
    categoryFilter: string;
    setCategoryFilter: (v: string) => void;
    graphCategories: string[];
    savingCategories: string[];
    categories: Category[];
    filteredTotal: number;
    yearlyIncome: number;
    incomeTotal: number;
    yearlyExpense: number;
    expenseTotal: number;
    yearlySaving: number;
    savingTotal: number;
    yearlyTotal: number;
    total: number;
    variableBudgetTotal: number;
    remainVariableBudget: number;
    name: string;
    setName: (value: string) => void;
    memo: string;
    setMemo: (value: string) => void;
    amount: string;
    setAmount: (value: string) => void;
    date: string;
    setDate: (value: string) => void;
    type: string;
    setType: (value: string) => void;
    category: string;
    setCategory: (value: string) => void;
    spendType: string;
    setSpendType: (value: string) => void;
    currentCategories: string[];
    addItem: () => void;
    editingId: number | null;
    role: string;
    canWriteTransactions: boolean;
    canDeleteTransactions: boolean;
};

export default function AccountView(props: AccountViewProps) {
    const {
        mainTab, filter, view, selectedYear, setSelectedYear,
        selectedMonth, setSelectedMonth, startDate, setStartDate, endDate, setEndDate,
        search, setSearch, categoryFilter, setCategoryFilter, graphCategories,
        savingCategories, categories, filteredTotal, yearlyIncome, incomeTotal,
        yearlyExpense, expenseTotal, yearlySaving, savingTotal, yearlyTotal, total,
        categoryData, yearlyCategoryData, budgetCompareData, handleFileUpload, selectedFileName,
        exportToExcel, periodFilteredItems, loadingItems, groupMembers, selectedCreator, setSelectedCreator,
        deleteItem, startEdit, monthlyData, topCategories,
        items, budgets, saveBudget, isRealExpense, variableBudgetTotal, remainVariableBudget,
        name, setName, memo, setMemo, amount, setAmount, date, setDate, type, setType,
        category, setCategory, spendType, setSpendType, currentCategories, addItem, editingId, role,
        canWriteTransactions, canDeleteTransactions
    } = props;

    const mobileBudgetCompareData = budgetCompareData.filter(
    (entry) => Number(entry.남은예산) !== 0
);

    // 스타일 설정
    const inputClass =
        "min-h-11 rounded-xl px-3 py-2.5 bg-white text-[#292238] border border-[#f0e8f5] focus:outline-none focus:ring-2 focus:ring-[#796982]/20 focus:border-[#796982]";

    // 카테고리 필터 옵션 메모이제이션
    const filteredOptions = useMemo(() => {
        return graphCategories.filter((cat) => {
            if (filter === "saving") return savingCategories.includes(cat);
            if (filter === "income") return categories.some((c) => c.name === cat && c.type === "income");
            if (filter === "all") return true;
            return categories.some((c) => c.name === cat && c.type === filter);
        });
    }, [graphCategories, filter, savingCategories, categories]);

    // 기간 이동 버튼 핸들러
    const handlePageSelect = (direction: "prev" | "next") => {
        const [year, month] = selectedMonth.split("-").map(Number);
        const offset = direction === "prev" ? -1 : 1;
        const currentDate =
            view === "year"
                ? new Date(year + offset, month - 1, 1)
                : new Date(year, month - 1 + offset, 1);

        if (view === "year") {
            setSelectedYear(currentDate.getFullYear().toString());
        }
        setSelectedMonth(getLocalMonthString(currentDate));
    };

    if (mainTab !== "account") return null;

    return (
        <>
            

           

            {/* 3. 기간 이동 컨테이너 */}
            <div className="mb-4 flex flex-wrap items-center gap-2 rounded-2xl border border-[#f0e8f5] bg-white p-3 shadow-sm">
                <button onClick={() => handlePageSelect("prev")} className={`${inputClass} px-3 font-bold shadow-sm`}>
                    ◀
                </button>

                {view === "year" ? (
                    <select
                        value={selectedYear}
                        onChange={(e) => {
                            setSelectedYear(e.target.value);
                            setSelectedMonth(`${e.target.value}-01`);
                        }}
                        className={`${inputClass} font-semibold`}
                    >
                        {Array.from({ length: 31 }, (_, i) => new Date().getFullYear() - 15 + i).map((year) => (
                            <option key={year} value={year}>{year}년</option>
                        ))}
                    </select>
                ) : (
                    <input
                        type="month"
                        value={selectedMonth}
                        onChange={(e) => setSelectedMonth(e.target.value)}
                        className={`${inputClass} font-semibold`}
                    />
                )}

                <button onClick={() => handlePageSelect("next")} className={`${inputClass} px-3 font-bold shadow-sm`}>
                    ▶
                </button>
            </div>

            {/* 4. 기간 조회 전용 달력 */}
            {(view === "list" || view === "year") && (
                <div className="mb-4 flex flex-wrap items-center gap-2 rounded-2xl border border-[#f0e8f5] bg-white p-3 shadow-sm">
                    <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className={inputClass} />
                    <span className="text-gray-500">~</span>
                    <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className={inputClass} />
                    {(startDate || endDate) && (
                        <button
                            onClick={() => { setStartDate(""); setEndDate(""); }}
                            className="px-3 py-2 rounded-xl text-sm font-medium bg-gray-200 text-black"
                        >
                            초기화
                        </button>
                    )}
                </div>
            )}

            {/* 기간조회 안내 */}
            {(startDate || endDate) && (
                <div className="mb-4 rounded-xl px-3 py-2 text-sm font-medium bg-orange-50 border border-orange-200 text-orange-700">
                    📅 기간조회 사용 중 (월 선택 무시)
                </div>
            )}

            {/* 5. 검색 및 카테고리 필터 바 */}
            <div className="mb-4 grid grid-cols-1 gap-2.5 rounded-2xl border border-[#f0e8f5] bg-white p-3 shadow-sm sm:mb-5 sm:grid-cols-2 sm:gap-3 sm:p-5 lg:grid-cols-3">
                <input
                    type="text"
                    placeholder="검색어 입력"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className={`${inputClass} w-full`}
                />

                <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className={`${inputClass} w-full`}>
                    <option value="all">전체 카테고리</option>
                    {filteredOptions.map((cat) => (
                        <option key={cat} value={cat}>{cat}</option>
                    ))}
                </select>

                <div className="min-h-11 rounded-xl border border-[#f0e8f5] bg-[#fffaff] px-4 py-2.5 flex items-center justify-between">
                    <span className="text-sm font-semibold text-gray-700">현재 합계</span>
                    <span className="font-extrabold text-lg text-red-600">₩ {filteredTotal.toLocaleString()}</span>
                </div>
            </div>

            {/* 작성자별 전체 통계 필터 */}
<div className="mb-5 flex gap-2 overflow-x-auto rounded-2xl border border-[#f0e8f5] bg-white p-3 pb-3 shadow-sm">
    {[
        { id: "all", label: "전체" },
        ...groupMembers.map((member) => ({
            id: member.id,
            label: member.nickname,
        })),
    ].map((member) => (
        <button
            key={member.id}
            onClick={() => setSelectedCreator(member.id)}
            className={`shrink-0 px-4 py-2.5 rounded-full whitespace-nowrap text-sm font-semibold transition-all ${
    selectedCreator === member.id
        ? "bg-[#796982] text-white shadow-sm"
        : "bg-white text-[#665675] border border-[#f0e8f5] hover:bg-[#fffaff]"
}`}
        >
            {member.label}
        </button>
    ))}
</div>

            {/* 6. 요약 대시보드 카드 */}
            {view !== "calendar" && (
                <SummaryCards
                    totalIncome={view === "year" ? yearlyIncome : incomeTotal}
                    totalExpense={view === "year" ? yearlyExpense : expenseTotal}
                    totalSaving={view === "year" ? yearlySaving : savingTotal}
                    currentBalance={view === "year" ? yearlyTotal : total}
                    monthlyVariableBudget={variableBudgetTotal}
                    remainingVariableBudget={remainVariableBudget}
                />
            )}

            {/* 7. 리스트 뷰 영역 */}
            {view === "list" && (
                <div className="mt-4">
                    {filter !== "income" && (
                        <>
                            <div className="mb-4 rounded-2xl border border-[#f0e8f5] bg-white p-3 shadow-sm sm:p-5">
                                <CategoryChart view={view} categoryData={categoryData} yearlyCategoryData={yearlyCategoryData} />
                            </div>

                            <div className="mb-4 rounded-2xl border border-[#f0e8f5] bg-white p-3 shadow-sm sm:p-5">
                                <h3 className="mb-4 text-base font-extrabold text-[#292238]">
    예산 대비 사용 현황
</h3>
                                {/* 모바일: 0원 제외 가로 막대그래프 */}
<div
    className="w-full sm:hidden"
    style={{ height: Math.max(260, mobileBudgetCompareData.length * 42 + 40) }}
>
    {mobileBudgetCompareData.length > 0 ? (
        <ResponsiveContainer width="100%" height="100%">
            <BarChart
                data={mobileBudgetCompareData}
                layout="vertical"
                margin={{ top: 8, right: 12, left: 0, bottom: 8 }}
            >
                <CartesianGrid
                    stroke="#eef0f3"
                    strokeDasharray="3 3"
                    horizontal={false}
                />
                <XAxis
                    type="number"
                    domain={["auto", "auto"]}
                    tick={{ fontSize: 10, fill: "#81768c" }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(value) =>
                        Math.abs(value) >= 10000
                            ? `${Math.round(value / 10000)}만`
                            : value.toLocaleString()
                    }
                />
                <YAxis
                    type="category"
                    dataKey="name"
                    width={85}
                    interval={0}
                    tick={{ fontSize: 11, fill: "#81768c" }}
                    axisLine={false}
                    tickLine={false}
                />
                <Tooltip
                    formatter={(value) => [
                        `₩${Number(value).toLocaleString()}`,
                        "남은예산",
                    ]}
                    contentStyle={{
                        borderRadius: "12px",
                        border: "1px solid #f0e8f5",
                        boxShadow: "0 4px 12px rgba(0,0,0,0.06)",
                    }}
                />
                <Bar
                    dataKey="남은예산"
                    radius={[0, 6, 6, 0]}
                    maxBarSize={24}
                >
                    {mobileBudgetCompareData.map((entry, index) => (
                        <Cell
                            key={`cell-${index}`}
                            fill={entry.남은예산 >= 0 ? "#796982" : "#b77b87"}
                        />
                    ))}
                </Bar>
            </BarChart>
        </ResponsiveContainer>
    ) : (
        <div className="flex h-full items-center justify-center text-sm text-[#81768c]">
            표시할 예산 항목이 없습니다.
        </div>
    )}
</div>
{/* PC: 기존 세로 막대그래프 */}
<div className="hidden h-64 w-full sm:block sm:h-80">
    <ResponsiveContainer width="100%" height="100%">
        <BarChart
            data={budgetCompareData}
            margin={{ top: 8, right: 12, left: 0, bottom: 35 }}
        >
            <CartesianGrid
                stroke="#eef0f3"
                strokeDasharray="3 3"
                vertical={false}
            />
            <XAxis
                dataKey="name"
                angle={-35}
                textAnchor="end"
                interval={0}
                height={55}
                tick={{ fontSize: 11, fill: "#81768c" }}
                axisLine={false}
                tickLine={false}
            />
            <YAxis
                domain={["auto", "auto"]}
                tick={{ fontSize: 11, fill: "#81768c" }}
                axisLine={false}
                tickLine={false}
                width={55}
                tickFormatter={(value) =>
                    value >= 10000
                        ? `${Math.round(value / 10000)}만`
                        : value.toLocaleString()
                }
            />
            <Tooltip
                formatter={(value) => [
                    `₩${Number(value).toLocaleString()}`,
                    "남은예산",
                ]}
                contentStyle={{
                    borderRadius: "12px",
                    border: "1px solid #f0e8f5",
                    boxShadow: "0 4px 12px rgba(0,0,0,0.06)",
                }}
            />
            <Bar dataKey="남은예산" radius={[6, 6, 0, 0]} maxBarSize={42}>
                {budgetCompareData.map((entry, index) => (
                    <Cell
                        key={`cell-${index}`}
                        fill={entry.남은예산 >= 0 ? "#796982" : "#b77b87"}
                    />
                ))}
            </Bar>
        </BarChart>
    </ResponsiveContainer>
</div>
                            </div>
                        </>
                    )}

                    <div className="space-y-4 pb-3">
                        {canWriteTransactions && (
                            <TransactionForm
                                name={name} setName={setName} memo={memo} setMemo={setMemo}
                                amount={amount} setAmount={setAmount} date={date} setDate={setDate}
                                type={type} setType={setType} category={category} setCategory={setCategory}
                                spendType={spendType} setSpendType={setSpendType}
                                currentCategories={currentCategories} addItem={addItem} editingId={editingId}
                            />
                        )}

                        <div className="mb-5 mt-4 rounded-2xl border border-[#f0e8f5] bg-white p-5 text-center shadow-sm sm:p-6">
                            <div className="text-3xl mb-2">📊</div>
                            <h3 className="font-bold text-base mb-1">Excel 가져오기 / 내보내기</h3>
                            <p className="text-xs mb-4 text-gray-500">{canWriteTransactions ? "파일을 선택하거나 기존 데이터를 내보낼 수 있습니다." : "모임원은 Excel 내보내기만 사용할 수 있습니다."}</p>
                            <div className="flex flex-col justify-center gap-3 sm:flex-row">
                                {canWriteTransactions && (
                                    <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#796982] text-white text-sm font-medium cursor-pointer hover:bg-[#66576f] transition">
                                        📁 파일 선택
                                        <input type="file" accept=".xlsx,.xls" onChange={handleFileUpload} className="hidden" />
                                    </label>
                                )}
                                <button onClick={exportToExcel} className="px-4 py-2.5 rounded-xl bg-green-600 text-white text-sm font-medium hover:bg-green-700 transition">
                                    📥 Excel 내보내기
                                </button>
                            </div>
                            <div className="mt-3 text-xs text-gray-500">
                                {selectedFileName ? <span>✅ {selectedFileName}</span> : <span>선택된 파일 없음</span>}
                            </div>
                        </div>

                        <ListView
                            items={periodFilteredItems}
                            loadingItems={loadingItems}
                            groupMembers={groupMembers}
                            deleteItem={deleteItem}
                            startEdit={startEdit}
                            canWriteTransactions={canWriteTransactions}
                            canDeleteTransactions={canDeleteTransactions}
                        />
                    </div>
                </div>
            )}

            {/* 8. 달력 뷰 영역 */}
            {view === "calendar" && (
                <CalendarView items={periodFilteredItems} selectedMonth={selectedMonth} />
            )}

            {/* 9. 연요약 통계 뷰 영역 */}
            {view === "year" && (
                <div className="space-y-4 mt-4">
                    {[
                        { title: "월별 지출", key: "지출", color: "#b77b87", isPercent: false },
                        { title: "월별 저축률", key: "저축률", color: "#b38d9c", isPercent: true },
                        { title: "월별 소비패턴", keys: ["수입", "지출", "저축"], colors: ["#8c7a9b", "#b77b87", "#b38d9c"], isMulti: true }
                    ].map((chart, idx) => (
                        <div key={idx} className="rounded-2xl border border-[#f0e8f5] bg-white p-3.5 shadow-sm sm:p-5">
                            <h3 className="mb-3 text-sm font-extrabold sm:mb-4">{chart.title}</h3>
                            <div className="h-56 w-full sm:h-80">
    <ResponsiveContainer width="100%" height="100%">
        <BarChart
            data={monthlyData}
            margin={{ top: 8, right: 8, left: 0, bottom: 5 }}
        >
            <CartesianGrid
                stroke="#eef0f3"
                strokeDasharray="3 3"
                vertical={false}
            />
            <XAxis
                dataKey="month"
                tick={{ fontSize: 11, fill: "#81768c" }}
                axisLine={false}
                tickLine={false}
            />
            <YAxis
                tick={{ fontSize: 11, fill: "#81768c" }}
                axisLine={false}
                tickLine={false}
                width={55}
                tickFormatter={(value) =>
                    chart.isPercent
                        ? `${value}%`
                        : value >= 10000
                            ? `${Math.round(value / 10000)}만`
                            : value.toLocaleString()
                }
            />
            <Tooltip
                formatter={(value) => [
                    chart.isPercent
                        ? `${value}%`
                        : `₩${Number(value).toLocaleString()}`,
                    " ",
                ]}
                contentStyle={{
                    borderRadius: "12px",
                    border: "1px solid #f0e8f5",
                    boxShadow: "0 4px 12px rgba(0,0,0,0.06)",
                }}
            />
            {chart.isMulti ? (
                chart.keys?.map((k, i) => (
                    <Bar
                        key={k}
                        dataKey={k}
                        fill={chart.colors?.[i]}
                        radius={[4, 4, 0, 0]}
                    />
                ))
            ) : (
                <Bar
                    dataKey={chart.key}
                    fill={chart.color}
                    radius={[4, 4, 0, 0]}
                />
            )}
        </BarChart>
    </ResponsiveContainer>
</div>
                        </div>
                    ))}

                    <div className="rounded-2xl border border-[#f0e8f5] bg-white p-3.5 shadow-sm sm:p-5">
                        <h3 className="mb-4 text-sm font-extrabold">연간 카테고리 TOP5</h3>
                        <div className="space-y-4">
                            {topCategories.map((item, index) => {
                                const maxTotal = Math.max(...topCategories.map((category) => category.total), 0);
                                const shareWidth = maxTotal > 0 ? (item.total / maxTotal) * 100 : 0;

                                return (
                                    <div key={item.category} className="min-w-0">
                                        <div className="mb-1.5 flex items-center justify-between gap-3 text-sm">
                                            <span className="min-w-0 truncate font-medium text-gray-700">
                                                <span className="mr-1.5 text-xs font-bold text-[#9b8ba5]">{index + 1}</span>
                                                {item.category}
                                            </span>
                                            <span className="shrink-0 text-sm font-extrabold tabular-nums text-red-500">
                                                ₩{item.total.toLocaleString()}
                                            </span>
                                        </div>
                                        <div className="h-2 overflow-hidden rounded-full bg-[#f1edf3]">
                                            <div className="h-full rounded-full bg-[#b77b87]" style={{ width: `${shareWidth}%` }} />
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            )}

            {/* 10. 예산 관리 뷰 영역 */}
            {view === "budget" && role !== "member" && (
                <div className="mt-4 space-y-3">
                    {graphCategories
                        .filter((cat) => !savingCategories.includes(cat))
                        .map((cat) => {
                            const sourceItems = startDate || endDate ? periodFilteredItems : items;
                            const spent = sourceItems
                                .filter((item) => item.category === cat && isRealExpense(item))
                                .reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
                            const budget = Number(budgets[cat] || 0);
                            const percent = budget > 0 ? (spent / budget) * 100 : 0;
                            const remaining = budget - spent;
                            const progressWidth = Math.min(Math.max(percent, 0), 100);

                            return (
                                <div
                                    key={cat}
                                    className="rounded-2xl border border-[#f0e8f5] bg-white p-3.5 shadow-sm sm:p-4"
                                >
                                    <div className="mb-3 flex items-start justify-between gap-3">
                                        <div className="min-w-0">
                                            <h3 className="truncate text-sm font-bold text-[#292238] sm:text-base">{cat}</h3>
                                            <p className="mt-1 text-xs text-[#81768c]">
                                                {budget > 0
                                                    ? remaining >= 0
                                                        ? `남은 예산 ₩${remaining.toLocaleString()}`
                                                        : `예산 초과 ₩${Math.abs(remaining).toLocaleString()}`
                                                    : "아직 예산을 설정하지 않았어요."}
                                            </p>
                                        </div>
                                        <span
                                            className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-bold ${
                                                budget <= 0
                                                    ? "bg-gray-100 text-gray-500"
                                                    : percent > 100
                                                        ? "bg-red-50 text-red-600"
                                                        : "bg-[#f3edf7] text-[#796982]"
                                            }`}
                                        >
                                            {budget <= 0 ? "미설정" : `${Math.round(percent)}% 사용`}
                                        </span>
                                    </div>

                                    <div className="flex items-baseline justify-between gap-2">
                                        <span className="text-xs text-[#81768c]">사용 금액</span>
                                        <span className="text-sm font-extrabold tabular-nums text-[#292238] sm:text-base">
                                            ₩{spent.toLocaleString()}
                                            <span className="ml-1 font-medium text-[#81768c]">
                                                / ₩{budget.toLocaleString()}
                                            </span>
                                        </span>
                                    </div>

                                    <div
                                        className="mt-2 h-2.5 overflow-hidden rounded-full bg-[#f1edf3]"
                                        role="progressbar"
                                        aria-label={`${cat} 예산 사용률`}
                                        aria-valuemin={0}
                                        aria-valuemax={100}
                                        aria-valuenow={Math.round(progressWidth)}
                                    >
                                        <div
                                            className={`h-full rounded-full transition-all ${
                                                percent > 100 ? "bg-red-400" : "bg-[#9b78ad]"
                                            }`}
                                            style={{ width: `${progressWidth}%` }}
                                        />
                                    </div>

                                    <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                                        <label className="text-xs font-semibold text-[#665675]" htmlFor={`budget-${cat}`}>
                                            월 예산 설정
                                        </label>
                                        <input
                                            id={`budget-${cat}`}
                                            type="number"
                                            min="0"
                                            inputMode="numeric"
                                            value={budgets[cat] || ""}
                                            placeholder="예산 입력"
                                            onChange={(e) => saveBudget(cat, e.target.value)}
                                            className={`${inputClass} w-full py-2 text-sm tabular-nums sm:w-40`}
                                        />
                                    </div>
                                </div>
                            );
                        })}
                </div>
            )}
        </>
    );
}
