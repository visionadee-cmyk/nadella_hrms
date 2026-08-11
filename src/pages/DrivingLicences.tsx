import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Warning, CheckCircle, Clock, MagnifyingGlass, Plus, Eye, CalendarBlank, ClockCounterClockwise, Pencil } from '@phosphor-icons/react';
import { Button } from '../components/ui/Button';
import { Card, CardHeader, CardContent } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { 
  getAllDrivingLicences, 
  createDrivingLicence, 
  updateDrivingLicence, 
  deleteDrivingLicence,
  getDrivingLicenceSummary,
  getExpiringLicences,
  getDriverHistory,
  addDriverHistoryEntry
} from '../lib/drivingLicence';
import type { DrivingLicence, DriverHistoryEntry } from '../types';

export const DrivingLicences = () => {
  const [licences, setLicences] = useState<Array<{ employeeId: string; licence: DrivingLicence }>>([]);
  const [summary, setSummary] = useState<any>(null);
  const [expiringLicences, setExpiringLicences] = useState<Array<{ employeeId: string; licence: DrivingLicence; daysUntilExpiry: number }>>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<string | null>(null);
  const [selectedLicence, setSelectedLicence] = useState<DrivingLicence | null>(null);
  const [driverHistory, setDriverHistory] = useState<DriverHistoryEntry[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'expired' | 'expiring'>('all');

  const [formData, setFormData] = useState({
    employeeId: '',
    licenceNumber: '',
    vehicleCategory: '',
    issueDate: new Date(),
    expiryDate: new Date(),
    assignedVehicle: '',
    licenceType: 'light' as 'light' | 'heavy' | 'motorcycle' | 'commercial',
    status: 'active' as 'active' | 'expired' | 'suspended' | 'revoked',
  });

  const [historyFormData, setHistoryFormData] = useState({
    date: new Date(),
    incident: '',
    actionTaken: '',
    reportedBy: '',
  });

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const [licencesData, summaryData, expiringData] = await Promise.all([
        getAllDrivingLicences(),
        getDrivingLicenceSummary(),
        getExpiringLicences(30),
      ]);
      setLicences(licencesData);
      setSummary(summaryData);
      setExpiringLicences(expiringData);
    } catch (error) {
      console.error('Error loading driving licence data:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (selectedEmployee && selectedLicence) {
        // Update requires the document ID from Firestore
        await updateDrivingLicence(selectedLicence.id || '', formData);
      } else {
        await createDrivingLicence(formData.employeeId, formData as Omit<DrivingLicence, 'id'>);
      }
      setShowModal(false);
      setFormData({
        employeeId: '',
        licenceNumber: '',
        vehicleCategory: '',
        issueDate: new Date(),
        expiryDate: new Date(),
        assignedVehicle: '',
        licenceType: 'light' as 'light' | 'heavy' | 'motorcycle' | 'commercial',
        status: 'active' as 'active' | 'expired' | 'suspended' | 'revoked',
      });
      setSelectedEmployee(null);
      setSelectedLicence(null);
      loadData();
    } catch (error) {
      console.error('Error saving driving licence:', error);
    }
  };

  const handleHistorySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEmployee) return;
    
    try {
      await addDriverHistoryEntry(selectedEmployee, historyFormData);
      setHistoryFormData({
        date: new Date(),
        incident: '',
        actionTaken: '',
        reportedBy: '',
      });
      await loadDriverHistory(selectedEmployee);
    } catch (error) {
      console.error('Error adding driver history entry:', error);
    }
  };

  const loadDriverHistory = async (employeeId: string) => {
    try {
      const history = await getDriverHistory(employeeId);
      setDriverHistory(history);
    } catch (error) {
      console.error('Error loading driver history:', error);
    }
  };

  const handleViewHistory = async (employeeId: string) => {
    setSelectedEmployee(employeeId);
    await loadDriverHistory(employeeId);
    setShowHistoryModal(true);
  };

  const handleEdit = (employeeId: string, licence: DrivingLicence) => {
    setSelectedEmployee(employeeId);
    setSelectedLicence(licence);
    setFormData({
      employeeId,
      licenceNumber: licence.licenceNumber,
      vehicleCategory: licence.vehicleCategory,
      issueDate: licence.issueDate,
      expiryDate: licence.expiryDate,
      assignedVehicle: licence.assignedVehicle || '',
      licenceType: licence.licenceType,
      status: licence.status,
    });
    setShowModal(true);
  };

  const handleDelete = async (licenceId: string) => {
    if (!confirm('Are you sure you want to delete this driving licence?')) return;
    
    try {
      await deleteDrivingLicence(licenceId);
      loadData();
    } catch (error) {
      console.error('Error deleting driving licence:', error);
    }
  };

  const getDaysUntilExpiry = (expiryDate: Date) => {
    const now = new Date();
    const diff = Math.ceil((expiryDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return diff;
  };

  const getExpiryStatus = (days: number) => {
    if (days < 0) return 'expired';
    if (days <= 7) return 'urgent';
    if (days <= 30) return 'warning';
    return 'ok';
  };

  const filteredLicences = licences.filter(({ employeeId, licence }) => {
    const matchesSearch = licence.licenceNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         employeeId.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (filterStatus === 'all') return matchesSearch;
    
    if (filterStatus === 'active') return matchesSearch && licence.status === 'active';
    if (filterStatus === 'expired') return matchesSearch && licence.status === 'expired';
    if (filterStatus === 'expiring') {
      const days = getDaysUntilExpiry(licence.expiryDate);
      return matchesSearch && days <= 30 && days > 0;
    }
    
    return matchesSearch;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-secondary-900">Driving Licences</h1>
          <p className="text-secondary-600 mt-1">Manage employee driving licences, expiry tracking, and driver history</p>
        </div>
        <Button onClick={() => { setSelectedEmployee(null); setSelectedLicence(null); setShowModal(true); }}>
          <Plus className="w-5 h-5 mr-2" />
          Add Licence
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-secondary-600">Total Licences</p>
                <p className="text-3xl font-bold text-secondary-900">{summary?.totalLicences || 0}</p>
              </div>
              <CalendarBlank size={20} weight="regular" className="text-secondary-400" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-secondary-600">Active</p>
                <p className="text-3xl font-bold text-green-600">{summary?.activeLicences || 0}</p>
              </div>
              <CheckCircle className="w-6 h-6 text-green-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-secondary-600">Expiring Soon</p>
                <p className="text-3xl font-bold text-orange-600">{summary?.expiringSoon || 0}</p>
              </div>
              <Clock className="w-6 h-6 text-orange-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-secondary-600">Expired</p>
                <p className="text-3xl font-bold text-red-600">{summary?.expiredLicences || 0}</p>
              </div>
              <Warning size={24} weight="regular" className="text-red-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-secondary-600">Suspended</p>
                <p className="text-3xl font-bold text-yellow-600">{summary?.suspendedLicences || 0}</p>
              </div>
              <Warning size={24} weight="regular" className="text-yellow-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Expiring Licences Alert */}
      {expiringLicences.length > 0 && (
        <Card className="border-orange-200 bg-orange-50">
          <CardHeader>
            <h2 className="text-lg font-semibold text-orange-900">Expiring Licences Alert</h2>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {expiringLicences.slice(0, 5).map(({ employeeId, licence, daysUntilExpiry }) => (
                <div key={employeeId} className="flex items-center justify-between p-3 bg-white rounded-lg">
                  <div>
                    <p className="font-medium text-secondary-900">{employeeId}</p>
                    <p className="text-sm text-secondary-600">{licence.licenceNumber} - {licence.vehicleCategory}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-orange-600">{daysUntilExpiry} days</p>
                    <p className="text-xs text-secondary-500">{licence.expiryDate.toLocaleDateString()}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <Input
                placeholder="Search by licence number or employee ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                icon={<MagnifyingGlass size={20} weight="regular" />}
              />
            </div>
            <div className="flex gap-2">
              <Button
                variant={filterStatus === 'all' ? 'primary' : 'secondary'}
                onClick={() => setFilterStatus('all')}
              >
                All
              </Button>
              <Button
                variant={filterStatus === 'active' ? 'primary' : 'secondary'}
                onClick={() => setFilterStatus('active')}
              >
                Active
              </Button>
              <Button
                variant={filterStatus === 'expiring' ? 'primary' : 'secondary'}
                onClick={() => setFilterStatus('expiring')}
              >
                Expiring
              </Button>
              <Button
                variant={filterStatus === 'expired' ? 'primary' : 'secondary'}
                onClick={() => setFilterStatus('expired')}
              >
                Expired
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Licences List */}
      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold text-secondary-900">Driving Licences ({filteredLicences.length})</h2>
        </CardHeader>
        <CardContent>
          {filteredLicences.length === 0 ? (
            <p className="text-sm text-secondary-500">No driving licences found.</p>
          ) : (
            <div className="space-y-3">
              {filteredLicences.map(({ employeeId, licence }) => {
                const daysUntil = getDaysUntilExpiry(licence.expiryDate);
                const expiryStatus = getExpiryStatus(daysUntil);

                return (
                  <motion.div
                    key={employeeId}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-4 border border-secondary-200 rounded-lg bg-secondary-50 hover:bg-secondary-100 transition-colors"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3">
                          <h3 className="font-semibold text-secondary-900">{employeeId}</h3>
                          <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                            licence.status === 'active' ? 'bg-green-100 text-green-700' : 
                            licence.status === 'expired' ? 'bg-red-100 text-red-700' :
                            licence.status === 'suspended' ? 'bg-yellow-100 text-yellow-700' :
                            'bg-gray-100 text-gray-700'
                          }`}>
                            {licence.status}
                          </span>
                          <span className="px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-700">
                            {licence.licenceType}
                          </span>
                        </div>
                        <div className="mt-2 grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <p className="text-secondary-600">Licence: {licence.licenceNumber}</p>
                            <p className="text-secondary-600">Category: {licence.vehicleCategory}</p>
                          </div>
                          <div>
                            <p className="text-secondary-600">Assigned Vehicle: {licence.assignedVehicle || 'N/A'}</p>
                            <p className="text-secondary-600">Issue Date: {licence.issueDate.toLocaleDateString()}</p>
                          </div>
                        </div>
                        <div className="mt-3 flex items-center gap-1 text-sm">
                          <CalendarBlank size={16} weight="regular" />
                          <span className={
                            expiryStatus === 'urgent' ? 'text-red-600' : 
                            expiryStatus === 'warning' ? 'text-orange-600' : 
                            expiryStatus === 'expired' ? 'text-red-700' : 'text-green-600'
                          }>
                            Expiry: {daysUntil} days ({licence.expiryDate.toLocaleDateString()})
                          </span>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm" variant="secondary" onClick={() => handleViewHistory(employeeId)}>
                          <ClockCounterClockwise size={16} weight="regular" />
                        </Button>
                        <Button size="sm" variant="secondary" onClick={() => handleEdit(employeeId, licence)}>
                          <Pencil size={16} weight="regular" />
                        </Button>
                        <Button size="sm" variant="secondary" onClick={() => handleDelete(licence.id || '')}>
                          <Eye className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto"
          >
            <div className="p-6 border-b border-secondary-200">
              <h2 className="text-xl font-bold text-secondary-900">
                {selectedLicence ? 'Edit Driving Licence' : 'Add Driving Licence'}
              </h2>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-1">Employee ID *</label>
                <Input
                  value={formData.employeeId}
                  onChange={(e) => setFormData({ ...formData, employeeId: e.target.value })}
                  disabled={!!selectedLicence}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-1">Licence Number *</label>
                <Input
                  value={formData.licenceNumber}
                  onChange={(e) => setFormData({ ...formData, licenceNumber: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-1">Vehicle Category *</label>
                <Input
                  value={formData.vehicleCategory}
                  onChange={(e) => setFormData({ ...formData, vehicleCategory: e.target.value })}
                  placeholder="e.g., B1, B2, C1"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-1">Licence Type *</label>
                <select
                  value={formData.licenceType}
                  onChange={(e) => setFormData({ ...formData, licenceType: e.target.value as any })}
                  className="w-full px-4 py-2 border border-secondary-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  required
                >
                  <option value="light">Light Vehicle</option>
                  <option value="heavy">Heavy Vehicle</option>
                  <option value="motorcycle">Motorcycle</option>
                  <option value="commercial">Commercial</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-1">Issue Date *</label>
                <Input
                  type="date"
                  value={formData.issueDate.toISOString().split('T')[0]}
                  onChange={(e) => setFormData({ ...formData, issueDate: new Date(e.target.value) })}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-1">Expiry Date *</label>
                <Input
                  type="date"
                  value={formData.expiryDate.toISOString().split('T')[0]}
                  onChange={(e) => setFormData({ ...formData, expiryDate: new Date(e.target.value) })}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-1">Assigned Vehicle</label>
                <Input
                  value={formData.assignedVehicle}
                  onChange={(e) => setFormData({ ...formData, assignedVehicle: e.target.value })}
                  placeholder="Vehicle registration number"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-1">Status *</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                  className="w-full px-4 py-2 border border-secondary-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  required
                >
                  <option value="active">Active</option>
                  <option value="expired">Expired</option>
                  <option value="suspended">Suspended</option>
                  <option value="revoked">Revoked</option>
                </select>
              </div>
              <div className="flex justify-end gap-3 pt-4 border-t border-secondary-200">
                <Button type="button" variant="secondary" onClick={() => setShowModal(false)}>
                  Cancel
                </Button>
                <Button type="submit">
                  {selectedLicence ? 'Update' : 'Add'} Licence
                </Button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Driver History Modal */}
      {showHistoryModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
          >
            <div className="p-6 border-b border-secondary-200">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-secondary-900">Driver History - {selectedEmployee}</h2>
                <Button variant="secondary" size="sm" onClick={() => setShowHistoryModal(false)}>
                  Close
                </Button>
              </div>
            </div>
            <div className="p-6 space-y-6">
              {/* Add History Entry Form */}
              <div className="border-b border-secondary-200 pb-6">
                <h3 className="font-semibold text-secondary-900 mb-4">Add History Entry</h3>
                <form onSubmit={handleHistorySubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-secondary-700 mb-1">Date *</label>
                    <Input
                      type="date"
                      value={historyFormData.date.toISOString().split('T')[0]}
                      onChange={(e) => setHistoryFormData({ ...historyFormData, date: new Date(e.target.value) })}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-secondary-700 mb-1">Reported By *</label>
                    <Input
                      value={historyFormData.reportedBy}
                      onChange={(e) => setHistoryFormData({ ...historyFormData, reportedBy: e.target.value })}
                      required
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-secondary-700 mb-1">Incident *</label>
                    <textarea
                      value={historyFormData.incident}
                      onChange={(e) => setHistoryFormData({ ...historyFormData, incident: e.target.value })}
                      rows={2}
                      className="w-full px-4 py-2 border border-secondary-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                      required
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-secondary-700 mb-1">Action Taken</label>
                    <textarea
                      value={historyFormData.actionTaken}
                      onChange={(e) => setHistoryFormData({ ...historyFormData, actionTaken: e.target.value })}
                      rows={2}
                      className="w-full px-4 py-2 border border-secondary-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <Button type="submit" className="w-full">
                      Add Entry
                    </Button>
                  </div>
                </form>
              </div>

              {/* History List */}
              <div>
                <h3 className="font-semibold text-secondary-900 mb-4">History Records</h3>
                {driverHistory.length === 0 ? (
                  <p className="text-sm text-secondary-500">No history records found.</p>
                ) : (
                  <div className="space-y-3">
                    {driverHistory.map((entry) => (
                      <div key={entry.id} className="p-4 border border-secondary-200 rounded-lg bg-secondary-50">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <p className="font-medium text-secondary-900">{entry.incident}</p>
                              <span className="text-xs text-secondary-500">{entry.date.toLocaleDateString()}</span>
                            </div>
                            {entry.actionTaken && (
                              <p className="text-sm text-secondary-600 mt-1">Action: {entry.actionTaken}</p>
                            )}
                            <p className="text-xs text-secondary-500 mt-1">Reported by: {entry.reportedBy}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};
