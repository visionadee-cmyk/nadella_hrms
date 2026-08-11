import { useState } from 'react';
import { Buildings, Plus, Pencil, Trash, Users } from '@phosphor-icons/react';
import { Button } from '../components/ui/Button';
import { Card, CardHeader, CardContent } from '../components/ui/Card';

interface Department {
  id: string;
  name: string;
  code: string;
  head: string;
  employeeCount: number;
  location: string;
  status: 'active' | 'inactive';
}

export const Departments = () => {
  const [departments] = useState<Department[]>([
    { id: '1', name: 'Human Resources', code: 'HR', head: 'Ahmed Mohamed', employeeCount: 12, location: 'Main Office', status: 'active' },
    { id: '2', name: 'Finance', code: 'FIN', head: 'Fatima Ali', employeeCount: 8, location: 'Main Office', status: 'active' },
    { id: '3', name: 'IT Services', code: 'IT', head: 'Ibrahim Hassan', employeeCount: 15, location: 'Main Office', status: 'active' },
    { id: '4', name: 'Operations', code: 'OPS', head: 'Khadija Ahmed', employeeCount: 25, location: 'Warehouse', status: 'active' },
    { id: '5', name: 'Sales', code: 'SLS', head: 'Mohamed Ali', employeeCount: 18, location: 'Main Office', status: 'active' },
  ]);

  const [showModal, setShowModal] = useState(false);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-secondary-900">Departments</h1>
          <p className="text-secondary-600 mt-1">Manage organizational departments</p>
        </div>
        <Button onClick={() => setShowModal(true)}>
          <Plus size={20} weight="regular" className="mr-2" />
          Add Department
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        {departments.map((dept) => (
          <Card key={dept.id}>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center">
                    <Buildings size={24} weight="fill" className="text-primary-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-secondary-900">{dept.name}</h3>
                    <p className="text-sm text-secondary-600">{dept.code}</p>
                  </div>
                </div>
                <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                  dept.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                }`}>
                  {dept.status}
                </span>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-secondary-600">Department Head:</span>
                  <span className="font-medium text-secondary-900">{dept.head}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-secondary-600">Employees:</span>
                  <span className="font-medium text-secondary-900 flex items-center gap-1">
                    <Users size={16} weight="regular" />
                    {dept.employeeCount}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-secondary-600">Location:</span>
                  <span className="font-medium text-secondary-900">{dept.location}</span>
                </div>
                <div className="flex gap-2 pt-3 border-t border-secondary-200">
                  <Button variant="ghost" size="sm" className="flex-1">
                    <Pencil size={16} weight="regular" className="mr-1" />
                    Edit
                  </Button>
                  <Button variant="ghost" size="sm" className="flex-1 text-red-600 hover:text-red-700">
                    <Trash size={16} weight="regular" className="mr-1" />
                    Delete
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
            <h2 className="text-xl font-bold text-secondary-900 mb-4">Add Department</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-1">Department Name</label>
                <input
                  type="text"
                  className="w-full px-3 py-2 border border-secondary-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  placeholder="Enter department name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-1">Department Code</label>
                <input
                  type="text"
                  className="w-full px-3 py-2 border border-secondary-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  placeholder="Enter department code"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-1">Department Head</label>
                <input
                  type="text"
                  className="w-full px-3 py-2 border border-secondary-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  placeholder="Enter department head"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-1">Location</label>
                <input
                  type="text"
                  className="w-full px-3 py-2 border border-secondary-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  placeholder="Enter location"
                />
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <Button variant="secondary" onClick={() => setShowModal(false)} className="flex-1">
                Cancel
              </Button>
              <Button onClick={() => setShowModal(false)} className="flex-1">
                Add Department
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
