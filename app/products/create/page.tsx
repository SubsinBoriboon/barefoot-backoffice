'use client';

import DashboardLayout from '../../components/DashboardLayout';
import ProductForm from '../../components/ProductForm';

export default function CreateProductPage() {
  return (
    <DashboardLayout>
      <ProductForm mode="create" />
    </DashboardLayout>
  );
}
