import DashboardLayout from '../components/DashboardLayout';

export default function AnalyticsPage() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Analytics
          </h1>
          <p className="mt-2 text-gray-600 dark:text-gray-400">
            View detailed analytics and reports
          </p>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-lg shadow p-6 border border-gray-200 dark:border-gray-800">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
            Analytics Dashboard
          </h2>
          <p className="text-gray-500 dark:text-gray-400">
            Charts and analytics will be displayed here...
          </p>
        </div>
      </div>
    </DashboardLayout>
  );
}
