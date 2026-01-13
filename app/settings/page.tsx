import DashboardLayout from '../components/DashboardLayout';

export default function SettingsPage() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Settings
          </h1>
          <p className="mt-2 text-gray-600 dark:text-gray-400">
            Manage system settings and preferences
          </p>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-lg shadow p-6 border border-gray-200 dark:border-gray-800">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
            System Settings
          </h2>
          <p className="text-gray-500 dark:text-gray-400">
            Settings options will be displayed here...
          </p>
        </div>
      </div>
    </DashboardLayout>
  );
}
