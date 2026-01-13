'use client';

import { useState } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import Link from 'next/link';
import { SearchIcon, DownloadIcon } from '../components/icons';

const customers = Array.from({ length: 10 }, (_, i) => ({
  id: i + 1,
  name: 'รสนันท์ แสนสุวรรณวงศ์',
  email: 'uXXXXXXe@mail.com',
  phone: '0912345678',
  dateCreated: '1 ธ.ค. 2025 11:00 น.',
  initials: 'CN',
}));

export default function CustomersPage() {
  const [selectedCustomers, setSelectedCustomers] = useState<number[]>([]);

  const toggleCustomer = (id: number) => {
    setSelectedCustomers(prev =>
      prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]
    );
  };

  const toggleAll = () => {
    if (selectedCustomers.length === customers.length) {
      setSelectedCustomers([]);
    } else {
      setSelectedCustomers(customers.map(c => c.id));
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
              placeholder="Q ค้นหาจากข้อมูลลูกค้า"
              className="w-full px-4 py-2 pl-10 rounded-lg border border-gray-300 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-yellow-400"
            />
            <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          </div>
          <button className="px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 text-gray-700 flex items-center gap-2">
            <DownloadIcon className="w-5 h-5" />
            <span>Download CSV</span>
          </button>
        </div>

        {/* Customers Table */}
        <div className="bg-white rounded-lg shadow border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-4 py-3 text-left">
                    <input
                      type="checkbox"
                      checked={selectedCustomers.length === customers.length}
                      onChange={toggleAll}
                      className="rounded border-gray-300"
                    />
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">
                    <div className="flex items-center gap-1">
                      ข้อมูลลูกค้า <span className="text-xs">↕</span>
                    </div>
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">เบอร์โทรศัพท์</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">วันที่สร้างบัญชี</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700"></th>
                </tr>
              </thead>
              <tbody>
                {customers.map((customer) => (
                  <tr key={customer.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="px-4 py-4">
                      <input
                        type="checkbox"
                        checked={selectedCustomers.includes(customer.id)}
                        onChange={() => toggleCustomer(customer.id)}
                        className="rounded border-gray-300"
                      />
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-yellow-500 flex items-center justify-center">
                          <span className="text-white text-sm font-bold">{customer.initials}</span>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900">{customer.name}</p>
                          <p className="text-xs text-gray-500">{customer.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-sm text-gray-600">{customer.phone}</td>
                    <td className="px-4 py-4 text-sm text-gray-600">{customer.dateCreated}</td>
                    <td className="px-4 py-4">
                      <Link
                        href={`/customers/${customer.id}`}
                        className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 text-sm font-medium"
                      >
                        ดูรายละเอียด
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="px-4 py-4 border-t border-gray-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <select className="px-3 py-2 rounded-lg border border-gray-300 bg-white text-gray-900 text-sm">
                <option>10 รายการ</option>
                <option>20 รายการ</option>
                <option>50 รายการ</option>
              </select>
              <span className="text-sm text-gray-600">Showing 1-10 of 100 products</span>
            </div>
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
