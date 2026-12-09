"use client";

import MemberView from "@/components/MemberView";
import DuplicateModal from "@/components/DuplicateModal";
import CategoryManager from "@/components/CategoryManager";
import AccountView from "@/components/AccountView";
import IntroPage from "@/components/IntroPage";
import AnnouncementPopup from "@/components/AnnouncementPopup";
import GroupManagementPanel from "@/components/GroupManagementPanel";
import AppSidebar from "@/components/AppSidebar";
import ArchivedGroupsPanel from "@/components/ArchivedGroupsPanel";
import GroupStatusView from "@/components/GroupStatusView";
import { useGroupData } from "@/hooks/useGroupData";
import { useTransactionActions } from "@/hooks/useTransactionActions";
import { useTransactionExcel } from "@/hooks/useTransactionExcel";
import { useCategoryBudgetActions } from "@/hooks/useCategoryBudgetActions";
import { useGroupManagement } from "@/hooks/useGroupManagement";
import { useBudgetAnalytics } from "@/hooks/useBudgetAnalytics";
import { useGroupRole } from "@/hooks/useGroupRole";
import { useAuthSession } from "@/hooks/useAuthSession";
import { useTransactionForm } from "@/hooks/useTransactionForm";
import { useDuplicateImportState } from "@/hooks/useDuplicateImportState";
import { useTransactionFilters } from "@/hooks/useTransactionFilters";
import { useCategoryForm } from "@/hooks/useCategoryForm";
import { useGroupManagementState } from "@/hooks/useGroupManagementState";
import { useInitialNavigation } from "@/hooks/useInitialNavigation";
import { useCategorySelection } from "@/hooks/useCategorySelection";
import { useAppNavigationState } from "@/hooks/useAppNavigationState";

export default function Home() {
  // 인증 및 그룹 상태
  const { session, authLoading } = useAuthSession();
  const {
    groups, setGroups,
    archivedGroups, setArchivedGroups,
    deleteTargetGroup, setDeleteTargetGroup,
    deleteGroupNameInput, setDeleteGroupNameInput,
    loadingGroups, setLoadingGroups,
    currentGroupId, setCurrentGroupId,
    newGroupName, setNewGroupName,
    newGroupType, setNewGroupType,
  } = useGroupManagementState();

  // 화면 이동 및 선택 상태
  const {
    mainTab,
    setMainTab,
    isSidebarOpen,
    setIsSidebarOpen,
    selectedCreator,
    setSelectedCreator,
    view,
    setView,
  } = useAppNavigationState();

  const {
    editingId, setEditingId,
    name, setName,
    memo, setMemo,
    amount, setAmount,
    type, setType,
    category, setCategory,
    spendType, setSpendType,
    date, setDate,
  } = useTransactionForm();

  const {
    filter, setFilter,
    search, setSearch,
    categoryFilter, setCategoryFilter,
    selectedMonth, setSelectedMonth,
    selectedYear, setSelectedYear,
    startDate, setStartDate,
    endDate, setEndDate,
  } = useTransactionFilters();

  const {
    items,
    loadingItems,
    yearlyItems,
    categories,
    groupMembers,
    budgets,
    refreshTransactionData,
    fetchCategories,
    fetchBudgets,
  } = useGroupData({ currentGroupId, selectedMonth, selectedYear });

  const {
    duplicateItem,
    setDuplicateItem,
    duplicateResolve,
    setDuplicateResolve,
    duplicateIndex,
    setDuplicateIndex,
    duplicateTotal,
    setDuplicateTotal,
  } = useDuplicateImportState();

  const {
    fetchUserGroups,
    createGroup,
    creatingGroup,
    restoreArchivedGroup,
    permanentlyDeleteArchivedGroup,
    handleCopyInviteLink,
  } = useGroupManagement({
    userId: session?.user?.id,
    currentGroupId,
    newGroupName,
    newGroupType,
    deleteGroupNameInput,
    setGroups,
    setArchivedGroups,
    setCurrentGroupId,
    setLoadingGroups,
    setNewGroupName,
    setNewGroupType,
    setDeleteTargetGroup,
    setDeleteGroupNameInput,
  });

  useInitialNavigation({ setMainTab, setFilter, setView });

  const role = useGroupRole(currentGroupId, session?.user?.id);
  const currentGroupType = groups.find((group) => group.id === currentGroupId)?.group_type;
  const canWriteTransactions = role !== "member" || currentGroupType === "household";
  const canDeleteTransactions = role === "owner" || role === "admin";

  const handleLeaveGroup = async () => {
    await fetchUserGroups();
    setMainTab("account");
  };

  const {
    categorizedNames, graphCategories, isRealExpense, periodFilteredItems,
    categoryData, yearlyCategoryData, totals, budgetCompareData,
    variableBudgetTotal, remainVariableBudget, monthlyData, topCategories,
  } = useBudgetAnalytics({
    categories, type, spendType, filter, selectedCreator, items, yearlyItems,
    view, search, categoryFilter, startDate, endDate, selectedYear, budgets,
  });

  useCategorySelection({ categoryNames: categorizedNames.current, category, setCategory });

  const { addItem, deleteItem, startEdit } = useTransactionActions({
    name,
    amount,
    type,
    category,
    date,
    spendType,
    memo,
    currentGroupId,
    userId: session?.user?.id,
    editingId,
    currentCategories: categorizedNames.current,
    setEditingId,
    setName,
    setAmount,
    setType,
    setCategory,
    setSpendType,
    setDate,
    setMemo,
    refreshTransactionData,
  });

  // 카테고리 및 예산 액션
  const {
    addCategory: createCategory,
    deleteCategory,
    saveBudget,
  } = useCategoryBudgetActions({
    currentGroupId,
    userId: session?.user?.id,
    role,
    selectedMonth,
    fetchCategories,
    fetchBudgets,
  });

  const {
    categoryName,
    setCategoryName,
    categoryType,
    setCategoryType,
    addCategory,
  } = useCategoryForm({ currentGroupId, createCategory });

  const { handleFileUpload, exportToExcel, selectedFileName } = useTransactionExcel({
    currentGroupId,
    userId: session?.user?.id,
    selectedMonth,
    items,
    setDuplicateItem,
    setDuplicateResolve,
    setDuplicateIndex,
    setDuplicateTotal,
    refreshTransactionData,
    canWriteTransactions,
  });

  // 인증 상태에 따른 화면 분기
  // 인증 확인 중에도 공개 소개 페이지를 먼저 렌더링해 검색 엔진이 핵심 내용을 읽을 수 있게 합니다.
  // 로그인 세션이 확인되면 아래에서 실제 가계부 화면으로 전환됩니다.
  if (authLoading) return <IntroPage />;

  if (!session) return <IntroPage />;

  // 메인 레이아웃
  return (
    <main className="min-h-screen bg-[#fffaff] px-3 pt-16 pb-24 text-[#292238] sm:px-5 sm:pt-6 sm:pb-6 md:px-6 md:pl-20">
      <div className="mx-auto w-full max-w-6xl">
        <AnnouncementPopup />

        {/* 공유 가계부 관리 패널 */}
        <GroupManagementPanel
          groups={groups}
          currentGroupId={currentGroupId}
          setCurrentGroupId={setCurrentGroupId}
          newGroupType={newGroupType}
          setNewGroupType={setNewGroupType}
          newGroupName={newGroupName}
          setNewGroupName={setNewGroupName}
          createGroup={createGroup}
          creatingGroup={creatingGroup}
          handleCopyInviteLink={handleCopyInviteLink}
        />

        <AppSidebar
          mainTab={mainTab}
          setMainTab={setMainTab}
          filter={filter}
          setFilter={setFilter}
          view={view}
          setView={setView}
          role={role}
          isSidebarOpen={isSidebarOpen}
          setIsSidebarOpen={setIsSidebarOpen}
        />

        {/* 컨텐츠 조건부 뷰 출력 */}
        {loadingGroups ? (
          <GroupStatusView mode="loading" />
        ) : !currentGroupId && mainTab === "account" ? (
          <GroupStatusView mode="empty" />
        ) : (
          <>
            {mainTab === "account" && (
              <AccountView
                categoryData={categoryData}
                yearlyCategoryData={yearlyCategoryData}
                budgetCompareData={budgetCompareData}
                handleFileUpload={handleFileUpload}
                selectedFileName={selectedFileName}
                exportToExcel={exportToExcel}
                periodFilteredItems={periodFilteredItems}
                loadingItems={loadingItems}
                groupMembers={groupMembers}
                selectedCreator={selectedCreator}
                setSelectedCreator={setSelectedCreator}
                deleteItem={deleteItem}
                startEdit={startEdit}
                monthlyData={monthlyData}
                topCategories={topCategories}
                items={items}
                budgets={budgets}
                saveBudget={saveBudget}
                isRealExpense={isRealExpense}
                mainTab={mainTab}
                filter={filter}
                view={view}
                selectedYear={selectedYear}
                setSelectedYear={setSelectedYear}
                selectedMonth={selectedMonth}
                setSelectedMonth={setSelectedMonth}
                startDate={startDate}
                setStartDate={setStartDate}
                endDate={endDate}
                setEndDate={setEndDate}
                search={search}
                setSearch={setSearch}
                categoryFilter={categoryFilter}
                setCategoryFilter={setCategoryFilter}
                graphCategories={graphCategories}
                savingCategories={categorizedNames.saving}
                categories={categories}
                filteredTotal={totals.filteredTotal}
                incomeTotal={totals.incomeTotal}
                yearlyIncome={totals.yearlyIncome}
                expenseTotal={totals.expenseTotal}
                yearlyExpense={totals.yearlyExpense}
                savingTotal={totals.savingTotal}
                yearlySaving={totals.yearlySaving}
                total={totals.total}
                yearlyTotal={totals.yearlyTotal}
                variableBudgetTotal={variableBudgetTotal}
                remainVariableBudget={remainVariableBudget}
                name={name}
                setName={setName}
                memo={memo}
                setMemo={setMemo}
                amount={amount}
                setAmount={setAmount}
                date={date}
                setDate={setDate}
                type={type}
                setType={setType}
                category={category}
                setCategory={setCategory}
                spendType={spendType}
                setSpendType={setSpendType}
                currentCategories={categorizedNames.current}
                addItem={addItem}
                editingId={editingId}
                role={role}
                canWriteTransactions={canWriteTransactions}
                canDeleteTransactions={canDeleteTransactions}
              />
            )}

            {mainTab === "category" && (
              <CategoryManager
                categoryName={categoryName}
                setCategoryName={setCategoryName}
                categoryType={categoryType}
                setCategoryType={setCategoryType}
                addCategory={addCategory}
                fixedCategories={categorizedNames.fixed}
                variableCategories={categorizedNames.variable}
                allowanceCategories={categorizedNames.allowance}
                savingCategories={categorizedNames.saving}
                incomeCategories={categorizedNames.income}
                deleteCategory={deleteCategory}
                role={role}
              />
            )}

            {mainTab === "archived" && (
              <ArchivedGroupsPanel
                archivedGroups={archivedGroups}
                deleteTargetGroup={deleteTargetGroup}
                setDeleteTargetGroup={setDeleteTargetGroup}
                deleteGroupNameInput={deleteGroupNameInput}
                setDeleteGroupNameInput={setDeleteGroupNameInput}
                restoreArchivedGroup={restoreArchivedGroup}
                permanentlyDeleteArchivedGroup={permanentlyDeleteArchivedGroup}
              />
            )}

            {mainTab === "members" && (
              <MemberView
                currentGroupId={currentGroupId}
                role={role}
                onLeave={handleLeaveGroup}
              />
            )}
          </>
        )}
      </div>

      <DuplicateModal
        duplicateItem={duplicateItem}
        duplicateIndex={duplicateIndex}
        duplicateTotal={duplicateTotal}
        duplicateResolve={duplicateResolve}
        setDuplicateItem={setDuplicateItem}
      />
    </main>
  );
}
