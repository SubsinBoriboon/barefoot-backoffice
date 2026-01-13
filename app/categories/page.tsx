'use client';

import { useState } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import Link from 'next/link';
import { SearchIcon, DownloadIcon, EyeIcon, EditIcon, TrashIcon } from '../components/icons';

const categories = [
  { id: 1, name: 'FiveFingers', stock: 400, dateAdded: '1 ธ.ค. 2025 11:00 น.' },
  { id: 2, name: 'ไม่มีหมวดหมู่', stock: 400, dateAdded: '1 ธ.ค. 2025 11:00 น.' },
];

export default function CategoriesPage() {
  const [selectedCategories, setSelectedCategories] = useState<number[]>([]);

  const toggleCategory = (id: number) => {
    setSelectedCategories(prev =>
      prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]
    );
  };

  const toggleAll = () => {
    if (selectedCategories.length === categories.length) {
      setSelectedCategories([]);
    } else {
      setSelectedCategories(categories.map(c => c.id));
    }
  };

  return (
    <DashboardLayout>
      <div className="p-6 space-y-6">
        {/* Search and Actions */}
        <div className="flex items-center gap-4">
          <div className="flex-1 relative">
            <input
              type="text"
              placeholder="Q ค้นหาจากชื่อหมวดหมู่"
              className="w-full px-4 py-2 pl-10 rounded-lg border border-gray-300 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-yellow-400"
            />
            <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          </div>
          <button className="px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 text-gray-700 flex items-center gap-2">
            <DownloadIcon className="w-5 h-5" />
            <span>Download CSV</span>
          </button>
          <Link
            href="/categories/new"
            className="px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 flex items-center gap-2 font-medium"
          >
            <span>+</span>
            <span>เพิ่มหมวดหมู่</span>
          </Link>
        </div>

        {/* Categories Table */}
        <div className="bg-white rounded-lg shadow border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-4 py-3 text-left">
                    <input
                      type="checkbox"
                      checked={selectedCategories.length === categories.length}
                      onChange={toggleAll}
                      className="rounded border-gray-300"
                    />
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">
                    <div className="flex items-center gap-1">
                      หมวดหมู่ <span className="text-xs">↕</span>
                    </div>
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">คงคลัง</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">
                    <div className="flex items-center gap-1">
                      วันที่เพิ่มหมวดหมู่ <span className="text-xs">↕</span>
                    </div>
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700"></th>
                </tr>
              </thead>
              <tbody>
                {categories.map((category) => (
                  <tr key={category.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="px-4 py-4">
                      <input
                        type="checkbox"
                        checked={selectedCategories.includes(category.id)}
                        onChange={() => toggleCategory(category.id)}
                        className="rounded border-gray-300"
                      />
                    </td>
                    <td className="px-4 py-4 text-sm font-medium text-gray-900">{category.name}</td>
                    <td className="px-4 py-4 text-sm text-gray-600">{category.stock}</td>
                    <td className="px-4 py-4 text-sm text-gray-600">{category.dateAdded}</td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        <button className="text-gray-600 hover:text-gray-900">
                          <EyeIcon className="w-5 h-5" />
                        </button>
                        <button className="text-gray-600 hover:text-gray-900">
                          <EditIcon className="w-5 h-5" />
                        </button>
                        <button className="text-red-600 hover:text-red-900">
                          <TrashIcon className="w-5 h-5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="px-4 py-4 border-t border-gray-200 flex items-center justify-between">
            <div className="text-sm text-gray-600">Showing 1-2 of 2 products</div>
            <div className="flex items-center gap-2">
              <button className="px-3 py-2 rounded-lg border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 text-sm">
                &lt; Previous
              </button>
              {[1, 2, 3, 4, '...', 10].map((page, idx) => (
                <button
                  key={idx}
                  className={`px-3 py-2 rounded-lg text-sm ${
                    page === 1
                      ? 'bg-yellow-500 text-white'
                      : 'border border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  {page}
                </button>
              ))}
              <button className="px-3 py-2 rounded-lg border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 text-sm">
                Next &gt;
              </button>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
