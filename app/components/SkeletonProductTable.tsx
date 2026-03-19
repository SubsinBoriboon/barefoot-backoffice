'use client';

import React from 'react';

export default function SkeletonProductTable() {
  return (
    <div className="bg-white rounded-lg shadow border border-gray-200 overflow-hidden animate-pulse">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-4 py-3"><div className="h-4 w-4 bg-gray-200 rounded"></div></th>
              <th className="px-4 py-3"><div className="h-4 w-24 bg-gray-200 rounded"></div></th>
              <th className="px-4 py-3"><div className="h-4 w-16 bg-gray-200 rounded"></div></th>
              <th className="px-4 py-3"><div className="h-4 w-20 bg-gray-200 rounded"></div></th>
              <th className="px-4 py-3"><div className="h-4 w-12 bg-gray-200 rounded"></div></th>
              <th className="px-4 py-3"><div className="h-4 w-12 bg-gray-200 rounded"></div></th>
              <th className="px-4 py-3"><div className="h-4 w-24 bg-gray-200 rounded"></div></th>
              <th className="px-4 py-3"><div className="h-4 w-16 bg-gray-200 rounded"></div></th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {[...Array(5)].map((_, i) => (
              <tr key={i} className="border-b border-gray-100">
                <td className="px-4 py-4"><div className="h-4 w-4 bg-gray-100 rounded"></div></td>
                <td className="px-4 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gray-100 rounded"></div>
                    <div className="space-y-2">
                      <div className="h-4 w-32 bg-gray-100 rounded"></div>
                      <div className="h-3 w-20 bg-gray-50 rounded"></div>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-4"><div className="h-4 w-20 bg-gray-100 rounded"></div></td>
                <td className="px-4 py-4"><div className="h-4 w-24 bg-gray-100 rounded"></div></td>
                <td className="px-4 py-4"><div className="h-4 w-12 bg-gray-100 rounded"></div></td>
                <td className="px-4 py-4"><div className="h-4 w-16 bg-gray-100 rounded"></div></td>
                <td className="px-4 py-4"><div className="h-4 w-28 bg-gray-100 rounded"></div></td>
                <td className="px-4 py-4"><div className="h-6 w-16 bg-gray-100 rounded"></div></td>
                <td className="px-4 py-4">
                  <div className="flex gap-2">
                    <div className="h-6 w-6 bg-gray-100 rounded-full"></div>
                    <div className="h-6 w-6 bg-gray-100 rounded-full"></div>
                    <div className="h-6 w-6 bg-gray-100 rounded-full"></div>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="px-4 py-4 border-t border-gray-200 flex items-center justify-between">
        <div className="h-8 w-32 bg-gray-100 rounded-lg"></div>
        <div className="flex gap-2">
          <div className="h-8 w-20 bg-gray-100 rounded-lg"></div>
          <div className="h-8 w-8 bg-gray-100 rounded-lg"></div>
          <div className="h-8 w-8 bg-gray-100 rounded-lg"></div>
          <div className="h-8 w-20 bg-gray-100 rounded-lg"></div>
        </div>
      </div>
    </div>
  );
}
