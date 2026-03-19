'use client';

import { withBasePath } from '@/utils/basePath';

import { useState, useEffect, useCallback } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import ActivityEditModal from '../components/ActivityEditModal';
import { SearchIcon, DownloadIcon, EyeIcon, EditIcon, TrashIcon } from '../components/icons';
import DateRangeFilter from '../components/DateRangeFilter';

interface Activity {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  imgUrl: string | null;
  sortOrder: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

interface PaginationInfo {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export default function ActivitiesPage() {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [selectedActivities, setSelectedActivities] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [pagination, setPagination] = useState<PaginationInfo>({ total: 0, page: 1, limit: 10, totalPages: 0 });
  const [isDownloading, setIsDownloading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState<number | null>(null);
  const [editActivity, setEditActivity] = useState<Activity | null>(null);
  const [isNewModalOpen, setIsNewModalOpen] = useState(false);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const fetchActivities = useCallback(async (search = '', start?: string, end?: string) => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (start) params.append('startDate', start);
      if (end) params.append('endDate', end);
      if (search) params.append('search', search);

      const response = await fetch(withBasePath(`/api/activities?${params}`), {
        credentials: 'include',
      });

      if (!response.ok) {
        if (response.status === 401) {
          window.location.href = withBasePath('/login');
          return;
        }
        throw new Error('Failed to fetch activities');
      }

      const result = await response.json();
      let data: Activity[] = result.data || [];

      setActivities(data);
      setPagination({
        total: data.length,
        page: 1,
        limit: 10,
        totalPages: Math.ceil(data.length / 10),
      });
    } catch (err) {
      console.error('Error fetching activities:', err);
      setError('ไม่สามารถโหลดข้อมูลกิจกรรมได้');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchActivities(searchQuery, startDate, endDate);
  }, [fetchActivities, startDate, endDate]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchActivities(searchQuery, startDate, endDate);
  };

  const toggleActivity = (id: number) => {
    setSelectedActivities(prev =>
      prev.includes(id) ? prev.filter(a => a !== id) : [...prev, id]
    );
  };

  const toggleAll = () => {
    if (selectedActivities.length === activities.length) {
      setSelectedActivities([]);
    } else {
      setSelectedActivities(activities.map(a => a.id));
    }
  };

  const handleDelete = async (id: number, name: string) => {
    if (!window.confirm(`คุณต้องการลบกิจกรรม "${name}" หรือไม่?`)) {
      return;
    }

    setDeleteLoading(id);
    try {
      const response = await fetch(withBasePath(`/api/activities/${id}`), {
        method: 'DELETE',
        credentials: 'include',
      });

      if (!response.ok) {
        const result = await response.json();
        throw new Error(result.error || 'Failed to delete activity');
      }

      fetchActivities(searchQuery);
    } catch (err) {
      console.error('Error deleting activity:', err);
      alert(err instanceof Error ? err.message : 'เกิดข้อผิดพลาดในการลบกิจกรรม');
    } finally {
      setDeleteLoading(null);
    }
  };

  const downloadCSV = async () => {
    setIsDownloading(true);
    try {
      if (activities.length === 0) {
        alert('ไม่มีข้อมูลกิจกรรมสำหรับ export');
        return;
      }

      const headers = ['ID', 'ชื่อกิจกรรม', 'Slug', 'คำอธิบาย', 'ลำดับ', 'สถานะ', 'วันที่สร้าง'];

      const rows = activities.map(act => [
        act.id,
        act.name,
        act.slug,
        act.description || '',
        act.sortOrder,
        act.isActive ? 'เปิดใช้งาน' : 'ปิดใช้งาน',
        new Date(act.createdAt).toLocaleDateString('th-TH'),
      ]);

      const escapeCSV = (value: string | number) => {
        const str = String(value);
        if (str.includes(',') || str.includes('"') || str.includes('\n')) {
          return `"${str.replace(/"/g, '""')}"`;
        }
        return str;
      };

      const csvContent = [
        headers.map(escapeCSV).join(','),
        ...rows.map(row => row.map(escapeCSV).join(',')),
      ].join('\n');

      const BOM = '\uFEFF';
      const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });

      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.setAttribute('href', url);
      link.setAttribute('download', `activities_${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Error downloading CSV:', err);
      alert('เกิดข้อผิดพลาดในการ download CSV');
    } finally {
      setIsDownloading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('th-TH', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <DashboardLayout>
      <div className="p-6 space-y-6 max-w-[1440px] mx-auto">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <h1 className="text-[32px] font-bold text-[#101828]"></h1>
          <DateRangeFilter
            startDate={startDate}
            endDate={endDate}
            onStartDateChange={setStartDate}
            onEndDateChange={setEndDate}
          />
        </div>

        <form onSubmit={handleSearch} className="flex flex-col xl:flex-row items-center gap-4">
          <div className="flex-1 relative w-full">
            <input
              type="text"
              placeholder="ค้นหากิจกรรม..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-4 py-2 pl-10 rounded-lg border border-gray-300 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-yellow-400"
            />
            <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          </div>

          <button type="submit" className="px-4 py-2 bg-gray-100 border border-gray-300 rounded-lg hover:bg-gray-200 text-gray-700 whitespace-nowrap">
            ค้นหา
          </button>

          <button
            type="button"
            onClick={downloadCSV}
            disabled={isDownloading}
            className="px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 text-gray-700 flex items-center gap-2 disabled:opacity-50"
          >
            {isDownloading ? (
              <>
                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                <span>กำลังดาวน์โหลด...</span>
              </>
            ) : (
              <>
                <DownloadIcon className="w-5 h-5" />
                <span>Download CSV</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => setIsNewModalOpen(true)}
            className="px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 flex items-center gap-2 font-medium"
          >
            <span>+</span>
            <span>เพิ่มกิจกรรม</span>
          </button>
        </form>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-600">
            {error}
            <button onClick={() => fetchActivities(searchQuery)} className="ml-4 underline hover:no-underline">
              ลองใหม่
            </button>
          </div>
        )}

        {loading && (
          <div className="bg-white rounded-lg shadow border border-gray-200 p-8 text-center text-gray-500">
            กำลังโหลดข้อมูล...
          </div>
        )}

        {!loading && !error && (
          <div className="bg-white rounded-lg shadow border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-4 py-3 text-left">
                      <input
                        type="checkbox"
                        checked={selectedActivities.length === activities.length && activities.length > 0}
                        onChange={toggleAll}
                        className="rounded border-gray-300"
                      />
                    </th>
                    <th className="px-4 py-3 text-left">รูปภาพ</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">กิจกรรม</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">ลำดับ</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">สถานะ</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">วันที่เพิ่ม</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-700"></th>
                  </tr>
                </thead>
                <tbody>
                  {activities.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-8 text-center text-gray-500">
                        ไม่พบข้อมูลกิจกรรม
                      </td>
                    </tr>
                  ) : (
                    activities.map((activity) => (
                      <tr key={activity.id} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="px-4 py-4">
                          <input
                            type="checkbox"
                            checked={selectedActivities.includes(activity.id)}
                            onChange={() => toggleActivity(activity.id)}
                            className="rounded border-gray-300"
                          />
                        </td>
                        <td className="px-4 py-4">
                          {activity.imgUrl ? (
                            <img src={activity.imgUrl} alt={activity.name} className="w-12 h-12 object-cover rounded shadow border border-gray-200" />
                          ) : (
                            <div className="w-12 h-12 bg-gray-100 flex items-center justify-center rounded text-xs text-gray-400">ภาพ</div>
                          )}
                        </td>
                        <td className="px-4 py-4">
                          <div className="font-medium text-gray-900">{activity.name}</div>
                          <div className="text-xs text-gray-500">{activity.slug}</div>
                        </td>
                        <td className="px-4 py-4 text-sm text-gray-600">{activity.sortOrder}</td>
                        <td className="px-4 py-4">
                          <span
                            className={`px-2 py-1 rounded text-xs font-medium ${activity.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                              }`}
                          >
                            {activity.isActive ? 'เปิดใช้งาน' : 'ปิดใช้งาน'}
                          </span>
                        </td>
                        <td className="px-4 py-4 text-sm text-gray-600">{formatDate(activity.createdAt)}</td>
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-3">
                            <button
                              onClick={() => setEditActivity(activity)}
                              className="text-gray-600 hover:text-gray-900"
                              title="แก้ไข"
                            >
                              <EditIcon className="w-5 h-5" />
                            </button>
                            <button
                              onClick={() => handleDelete(activity.id, activity.name)}
                              disabled={deleteLoading === activity.id}
                              className="text-red-600 hover:text-red-900 disabled:opacity-50"
                              title="ลบ"
                            >
                              {deleteLoading === activity.id ? (
                                <svg className="animate-spin w-5 h-5" viewBox="0 0 24 24">
                                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                                </svg>
                              ) : (
                                <TrashIcon className="w-5 h-5" />
                              )}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="px-4 py-4 border-t border-gray-200 flex items-center justify-between">
              <div className="text-sm text-gray-600">แสดง {activities.length} รายการ</div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => fetchActivities(searchQuery)}
                  className="px-3 py-2 rounded-lg border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 text-sm"
                >
                  รีเฟรช
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      <ActivityEditModal
        activity={editActivity}
        isOpen={!!editActivity || isNewModalOpen}
        onClose={() => { setEditActivity(null); setIsNewModalOpen(false); }}
        onSave={() => fetchActivities(searchQuery)}
      />
    </DashboardLayout>
  );
}
