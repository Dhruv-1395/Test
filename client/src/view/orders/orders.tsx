import { Plus } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { PageHeader } from '@/components/common/PageHeader';
import { formatCurrency } from '@/lib/utils';
import { OrderDetailsModal } from './components/OrderDetailsModal';
import { OrderFormModal } from './components/OrderFormModal';
import { OrdersTable } from './components/OrdersTable';
import { useOrdersController } from './useOrders.controller';

export default function OrdersView() {
  const {
    orders,
    catalogProducts,
    totalOrdersCount,
    isLoading,
    isDeleting,
    errorMessage,
    customerSearch,
    viewMode,
    sortBy,
    sortOrder,
    page,
    pageSize,
    selectedOrder,
    isFormOpen,
    editingOrder,
    form,
    selectedLines,
    estimatedTotal,
    draftProductId,
    draftQuantity,
    deletingOrder,
    setPage,
    setSelectedOrder,
    setIsFormOpen,
    setDraftProductId,
    setDraftQuantity,
    setDeletingOrder,
    handleSearchChange,
    handleViewModeChange,
    handleSortChange,
    handlePageSizeChange,
    openCreateModal,
    openEditModal,
    addDraftItem,
    updateItemQuantity,
    removeFormItem,
    handleSubmitForm,
    confirmDelete,
  } = useOrdersController();

  const productOptions = catalogProducts.map((product) => ({
    label: `${product.name} (${formatCurrency(product.price)})`,
    value: String(product.id),
  }));

  return (
    <div className="space-y-5">
      <PageHeader
        title="All Orders"
        description="Manage customer orders, product items, and server-calculated totals."
        actions={
          <Button variant="primary" onClick={openCreateModal}>
            <Plus className="h-4 w-4" />
            Create Order
          </Button>
        }
      />

      {errorMessage ? (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {errorMessage}
        </div>
      ) : null}

      <OrdersTable
        orders={orders}
        customerSearch={customerSearch}
        viewMode={viewMode}
        sortBy={sortBy}
        sortOrder={sortOrder}
        totalOrdersCount={totalOrdersCount}
        page={page}
        pageSize={pageSize}
        isLoading={isLoading}
        onSearchChange={handleSearchChange}
        onViewModeChange={handleViewModeChange}
        onSortChange={handleSortChange}
        onPageChange={setPage}
        onPageSizeChange={handlePageSizeChange}
        onView={setSelectedOrder}
        onEdit={openEditModal}
        onDelete={setDeletingOrder}
      />

      <OrderDetailsModal
        order={selectedOrder}
        onClose={() => setSelectedOrder(null)}
      />

      <OrderFormModal
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
        editingOrder={editingOrder}
        form={form}
        productOptions={productOptions}
        draftProductId={draftProductId}
        draftQuantity={draftQuantity}
        selectedLines={selectedLines}
        estimatedTotal={estimatedTotal}
        onDraftProductChange={setDraftProductId}
        onDraftQuantityChange={setDraftQuantity}
        onAddItem={addDraftItem}
        onUpdateQuantity={updateItemQuantity}
        onRemoveItem={removeFormItem}
        onSubmit={handleSubmitForm}
      />

      <ConfirmDialog
        open={Boolean(deletingOrder)}
        onOpenChange={(open) => {
          if (!open) {
            setDeletingOrder(null);
          }
        }}
        title="Delete Order"
        description={
          deletingOrder
            ? `Are you sure you want to delete Order #${deletingOrder.id}?`
            : ''
        }
        confirmLabel="Delete Order"
        isLoading={isDeleting}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
