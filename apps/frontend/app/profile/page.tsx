'use client';

export default function ProfilePage() {
  return (
    <div className="container mx-auto p-6">
      <h1 className="text-3xl font-bold mb-8">Profile</h1>

      <div className="bg-white rounded-lg shadow p-6">
        <div className="space-y-6">
          <div>
            <h2 className="text-xl font-semibold mb-4">User Information</h2>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">User ID</label>
                <p className="text-gray-900">dev-user-123</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <p className="text-gray-900">user@example.com</p>
              </div>
            </div>
          </div>

          <hr />

          <div>
            <h2 className="text-xl font-semibold mb-4">Account</h2>
            <div className="space-y-3">
              <button className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600">
                Change Password
              </button>
              <button className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600">
                Logout
              </button>
            </div>
          </div>

          <hr />

          <div>
            <h2 className="text-xl font-semibold mb-4">Preferences</h2>
            <div className="space-y-3">
              <label className="flex items-center">
                <input type="checkbox" className="mr-2" defaultChecked />
                <span className="text-gray-700">Email notifications</span>
              </label>
              <label className="flex items-center">
                <input type="checkbox" className="mr-2" defaultChecked />
                <span className="text-gray-700">Task reminders</span>
              </label>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
