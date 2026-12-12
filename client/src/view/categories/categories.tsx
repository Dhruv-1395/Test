import { Plus } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { PageHeader } from '@/components/common/PageHeader';
import { CategoriesTable } from './components/CategoriesTable';
import { CategoryFormModal } from './components/CategoryFormModal';
import { useCategoriesController } from './useCategories.controller';

export default function CategoriesView() {
  const {
    categories,
    totalCategoriesCount,
    filteredCount,
    isLoading,
    isDeleting,
    errorMessage,
    searchQuery,
    sortBy,
    sortOrder,
    page,
    pageSize,
    isFormOpen,
    editingCategory,
    form,
    deletingCategory,
    setPage,
    setIsFormOpen,
    setDeletingCategory,
    handleSearchChange,
    handleSortChange,
    handlePageSizeChange,
    openCreateModal,
    openEditModal,
    handleSubmitForm,
    confirmDelete,
  } = useCategoriesController();

  return (
    <div className="space-y-5">
      <PageHeader
        title="All Categories"
        description="Organize catalog taxonomy and view assigned product counts."
        actions={
          <Button variant="primary" onClick={openCreateModal}>
            <Plus className="h-4 w-4" />
            Create Category
          </Button>
        }
      />

      {errorMessage ? (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {errorMessage}
        </div>
      ) : null}

      <CategoriesTable
        categories={categories}
        searchQuery={searchQuery}
        sortBy={sortBy}
        sortOrder={sortOrder}
        filteredCount={filteredCount}
        totalCategoriesCount={totalCategoriesCount}
        page={page}
        pageSize={pageSize}
        isLoading={isLoading}
        onSearchChange={handleSearchChange}
        onSortChange={handleSortChange}
        onPageChange={setPage}
        onPageSizeChange={handlePageSizeChange}
        onEdit={openEditModal}
        onDelete={setDeletingCategory}
      />

      <CategoryFormModal
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
        editingCategory={editingCategory}
        form={form}
        onSubmit={handleSubmitForm}
      />

      <ConfirmDialog
        open={Boolean(deletingCategory)}
        onOpenChange={(open) => {
          if (!open) {
            setDeletingCategory(null);
          }
        }}
        title="Delete Category"
        description={
          deletingCategory
            ? `Delete "${deletingCategory.name}"? Categories currently assigned to products cannot be deleted.`
            : ''
        }
        confirmLabel="Delete Category"
        isLoading={isDeleting}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
