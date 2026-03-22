'use client';

import { useParams } from 'next/navigation';
import DashboardLayout from '../../components/DashboardLayout';
import ProductForm from '../../components/ProductForm';

export default function ViewProductPage() {
  const params = useParams();
  const id = params.id ? Number(params.id) : undefined;

  return (
    <DashboardLayout>
      <ProductForm mode="view" productId={id} />
    </DashboardLayout>
  );
}
