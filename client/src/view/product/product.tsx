import { Plus } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { PageHeader } from '@/components/common/PageHeader';
import { ProductFormModal } from './components/ProductFormModal';
import { ProductsTable } from './components/ProductsTable';
import { useProductController } from './useProduct.controller';

export default function ProductView() {
  const {
    products,
    totalProductsCount,
    availableCategories,
    lowStockThreshold,
    isLoading,
    isDeleting,
    errorMessage,
    searchQuery,
    categoryFilter,
    sortBy,
    sortOrder,
    page,
    pageSize,
    isFormOpen,
    editingProduct,
    form,
    selectedCategoryIds,
    deletingProduct,
    setPage,
    setIsFormOpen,
    setDeletingProduct,
    handleSearchChange,
    handleCategoryFilterChange,
    handleSortChange,
    handleToggleSortOrder,
    handlePageSizeChange,
    openCreateModal,
    openEditModal,
    toggleFormCategory,
    handleSubmitForm,
    confirmDelete,
  } = useProductController();

  return (
    <div className="space-y-5">
      <PageHeader
        title="All Products"
        description="Manage catalog inventory, pricing, and multi-category assignments."
        actions={
          <Button variant="primary" onClick={openCreateModal}>
            <Plus className="h-4 w-4" />
            Create Product
          </Button>
        }
      />

      {errorMessage ? (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {errorMessage}
        </div>
      ) : null}

      <ProductsTable
        products={products}
        availableCategories={availableCategories}
        lowStockThreshold={lowStockThreshold}
        searchQuery={searchQuery}
        categoryFilter={categoryFilter}
        sortBy={sortBy}
        sortOrder={sortOrder}
        totalProductsCount={totalProductsCount}
        page={page}
        pageSize={pageSize}
        isLoading={isLoading}
        onSearchChange={handleSearchChange}
        onCategoryFilterChange={handleCategoryFilterChange}
        onSortChange={handleSortChange}
        onToggleSortOrder={handleToggleSortOrder}
        onPageChange={setPage}
        onPageSizeChange={handlePageSizeChange}
        onEdit={openEditModal}
        onDelete={setDeletingProduct}
      />

      <ProductFormModal
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
        editingProduct={editingProduct}
        form={form}
        availableCategories={availableCategories}
        selectedCategoryIds={selectedCategoryIds}
        onToggleCategory={toggleFormCategory}
        onSubmit={handleSubmitForm}
      />

      <ConfirmDialog
        open={Boolean(deletingProduct)}
        onOpenChange={(open) => {
          if (!open) {
            setDeletingProduct(null);
          }
        }}
        title="Delete Product"
        description={
          deletingProduct
            ? `Are you sure you want to remove "${deletingProduct.name}" from the catalog? This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete Product"
        isLoading={isDeleting}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
