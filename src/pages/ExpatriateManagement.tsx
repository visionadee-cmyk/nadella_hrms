import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Users, Warning, Clock, MagnifyingGlass, Plus, Pencil, Eye, CalendarBlank, FileText } from '@phosphor-icons/react';
import { Button } from '../components/ui/Button';
import { Card, CardHeader, CardContent } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { 
  getExpatriateDetails, 
  getAllExpatriates, 
  createExpatriateDetails, 
  updateExpatriateDetails, 
  getExpatriateSummary,
  getExpiringDocuments 
} from '../lib/expatriate';
import type { ExpatriateDetails } from '../types';

export const ExpatriateManagement = () => {
  const [expatriates, setExpatriates] = useState<Array<{ employeeId: string; details: ExpatriateDetails }>>([]);
  const [summary, setSummary] = useState<any>(null);
  const [expiringDocs, setExpiringDocs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [viewMode, setViewMode] = useState<'list' | 'details'>('list');
  const [selectedEmployee, setSelectedEmployee] = useState<string | null>(null);
  const [selectedDetails, setSelectedDetails] = useState<ExpatriateDetails | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'expiring' | 'expired'>('all');

  const [formData, setFormData] = useState({
    employeeId: '',
    passportNumber: '',
    passportIssueDate: new Date(),
    passportExpiryDate: new Date(),
    workPermitNumber: '',
    workPermitIssueDate: new Date(),
    workPermitExpiryDate: new Date(),
    visaType: '',
    visaNumber: '',
    visaIssueDate: new Date(),
    visaExpiryDate: new Date(),
    visaStatus: 'active' as 'active' | 'expired' | 'pending_renewal' | 'under_process' | 'cancelled',
    sponsoredBy: '',
    medicalFitnessExpiry: new Date(),
    insuranceExpiry: new Date(),
    accommodationDetails: '',
    familyMembers: '',
  });

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const [expatsData, summaryData, expiringData] = await Promise.all([
        getAllExpatriates(),
        getExpatriateSummary(),
        getExpiringDocuments(30),
      ]);
      setExpatriates(expatsData);
      setSummary(summaryData);
      setExpiringDocs(expiringData);
    } catch (error) {
      console.error('Error loading expatriate data:', error);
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
      if (selectedEmployee) {
        await updateExpatriateDetails(selectedEmployee, formData);
      } else {
        await createExpatriateDetails(formData.employeeId, formData as ExpatriateDetails);
      }
      setShowModal(false);
      setFormData({
        employeeId: '',
        passportNumber: '',
        passportIssueDate: new Date(),
        passportExpiryDate: new Date(),
        workPermitNumber: '',
        workPermitIssueDate: new Date(),
        workPermitExpiryDate: new Date(),
        visaType: '',
        visaNumber: '',
        visaIssueDate: new Date(),
        visaExpiryDate: new Date(),
        visaStatus: 'active',
        sponsoredBy: '',
        medicalFitnessExpiry: new Date(),
        insuranceExpiry: new Date(),
        accommodationDetails: '',
        familyMembers: '',
      });
      setSelectedEmployee(null);
      loadData();
    } catch (error) {
      console.error('Error saving expatriate details:', error);
    }
  };

  const handleViewDetails = async (employeeId: string) => {
    try {
      const details = await getExpatriateDetails(employeeId);
      if (details) {
        setSelectedDetails(details);
        setSelectedEmployee(employeeId);
        setViewMode('details');
      }
    } catch (error) {
      console.error('Error fetching expatriate details:', error);
    }
  };

  const handleEdit = (employeeId: string, details: ExpatriateDetails) => {
    setSelectedEmployee(employeeId);
    setFormData({
      employeeId,
      passportNumber: details.passportNumber,
      passportIssueDate: details.passportIssueDate,
      passportExpiryDate: details.passportExpiryDate,
      workPermitNumber: details.workPermitNumber || '',
      workPermitIssueDate: details.workPermitIssueDate || new Date(),
      workPermitExpiryDate: details.workPermitExpiryDate || new Date(),
      visaType: details.visaType || '',
      visaNumber: details.visaNumber || '',
      visaIssueDate: details.visaIssueDate || new Date(),
      visaExpiryDate: details.visaExpiryDate || new Date(),
      visaStatus: details.visaStatus || 'active',
      sponsoredBy: details.sponsoredBy || '',
      medicalFitnessExpiry: details.medicalFitnessExpiry || new Date(),
      insuranceExpiry: details.insuranceExpiry || new Date(),
      accommodationDetails: details.accommodationDetails || '',
      familyMembers: details.familyMembers || '',
    });
    setShowModal(true);
  };

  const getDaysUntilExpiry = (expiryDate?: Date) => {
    if (!expiryDate) return null;
    const now = new Date();
    const diff = Math.ceil((expiryDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return diff;
  };

  const getExpiryStatus = (days?: number) => {
    if (!days) return 'unknown';
    if (days < 0) return 'expired';
    if (days <= 7) return 'urgent';
    if (days <= 30) return 'warning';
    return 'ok';
  };

  const filteredExpatriates = expatriates.filter(({ details }) => {
    const matchesSearch = details.passportNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (details.visaNumber || '').toLowerCase().includes(searchTerm.toLowerCase());
    
    if (filterStatus === 'all') return matchesSearch;
    
    const visaDays = getDaysUntilExpiry(details.visaExpiryDate);
    const permitDays = getDaysUntilExpiry(details.workPermitExpiryDate);
    
    if (filterStatus === 'expiring') {
      return matchesSearch && ((visaDays && visaDays <= 30 && visaDays > 0) || (permitDays && permitDays <= 30 && permitDays > 0));
    }
    if (filterStatus === 'expired') {
      return matchesSearch && ((visaDays && visaDays <= 0) || (permitDays && permitDays <= 0));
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
          <h1 className="text-3xl font-bold text-secondary-900">Expatriate Management</h1>
          <p className="text-secondary-600 mt-1">Manage expatriate documents, visas, work permits, and compliance</p>
        </div>
        <Button onClick={() => { setSelectedEmployee(null); setShowModal(true); }}>
          <Plus size={20} weight="regular" className="mr-2" />
          Add Expatriate
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-secondary-600">Total Expatriates</p>
                <p className="text-3xl font-bold text-secondary-900">{summary?.totalExpatriates || 0}</p>
              </div>
              <Users className="w-6 h-6 text-primary-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-secondary-600">Expiring Visas</p>
                <p className="text-3xl font-bold text-orange-600">{summary?.expiringVisas || 0}</p>
              </div>
              <Clock className="w-6 h-6 text-orange-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-secondary-600">Expiring Work Permits</p>
                <p className="text-3xl font-bold text-yellow-600">{summary?.expiringWorkPermits || 0}</p>
              </div>
              <Warning size={24} weight="regular" className="text-yellow-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-secondary-600">Expiring Medical</p>
                <p className="text-3xl font-bold text-blue-600">{summary?.expiringMedical || 0}</p>
              </div>
              <FileText className="w-6 h-6 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-secondary-600">Expired Documents</p>
                <p className="text-3xl font-bold text-red-600">{summary?.expiredDocuments || 0}</p>
              </div>
              <Warning size={24} weight="regular" className="text-red-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Expiring Documents Alert */}
      {expiringDocs.length > 0 && (
        <Card className="border-orange-200 bg-orange-50">
          <CardHeader>
            <h2 className="text-lg font-semibold text-orange-900">Expiring Documents Alert</h2>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {expiringDocs.slice(0, 5).map((doc) => (
                <div key={doc.id} className="flex items-center justify-between p-3 bg-white rounded-lg">
                  <div>
                    <p className="font-medium text-secondary-900">{doc.employeeName}</p>
                    <p className="text-sm text-secondary-600">{doc.documentName} - {doc.documentType}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-orange-600">{doc.daysUntilExpiry} days</p>
                    <p className="text-xs text-secondary-500">{new Date(doc.expiryDate).toLocaleDateString()}</p>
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
                placeholder="Search by passport or visa number..."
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

      {/* Expatriates List */}
      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold text-secondary-900">Expatriates ({filteredExpatriates.length})</h2>
        </CardHeader>
        <CardContent>
          {filteredExpatriates.length === 0 ? (
            <p className="text-sm text-secondary-500">No expatriates found.</p>
          ) : (
            <div className="space-y-3">
              {filteredExpatriates.map(({ employeeId, details }) => {
                const visaDays = getDaysUntilExpiry(details.visaExpiryDate);
                const permitDays = getDaysUntilExpiry(details.workPermitExpiryDate);
                const visaStatus = getExpiryStatus(visaDays ?? undefined);
                const permitStatus = getExpiryStatus(permitDays ?? undefined);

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
                            details.visaStatus === 'active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                          }`}>
                            {details.visaStatus || 'Unknown'}
                          </span>
                        </div>
                        <div className="mt-2 grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <p className="text-secondary-600">Passport: {details.passportNumber}</p>
                            <p className="text-secondary-600">Visa: {details.visaNumber || 'N/A'}</p>
                          </div>
                          <div>
                            <p className="text-secondary-600">Work Permit: {details.workPermitNumber || 'N/A'}</p>
                            <p className="text-secondary-600">Sponsored by: {details.sponsoredBy || 'N/A'}</p>
                          </div>
                        </div>
                        <div className="mt-3 flex gap-4">
                          {details.visaExpiryDate && (
                            <div className={`flex items-center gap-1 text-sm ${
                              visaStatus === 'urgent' ? 'text-red-600' : 
                              visaStatus === 'warning' ? 'text-orange-600' : 
                              visaStatus === 'expired' ? 'text-red-700' : 'text-green-600'
                            }`}>
                              <CalendarBlank size={16} weight="regular" />
                              Visa: {visaDays !== null ? `${visaDays} days` : 'N/A'}
                            </div>
                          )}
                          {details.workPermitExpiryDate && (
                            <div className={`flex items-center gap-1 text-sm ${
                              permitStatus === 'urgent' ? 'text-red-600' : 
                              permitStatus === 'warning' ? 'text-orange-600' : 
                              permitStatus === 'expired' ? 'text-red-700' : 'text-green-600'
                            }`}>
                              <CalendarBlank size={16} weight="regular" />
                              Permit: {permitDays !== null ? `${permitDays} days` : 'N/A'}
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm" variant="secondary" onClick={() => handleViewDetails(employeeId)}>
                          <Eye size={16} weight="regular" />
                        </Button>
                        <Button size="sm" variant="secondary" onClick={() => handleEdit(employeeId, details)}>
                          <Pencil size={16} weight="regular" />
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
            className="bg-white rounded-2xl shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto"
          >
            <div className="p-6 border-b border-secondary-200">
              <h2 className="text-xl font-bold text-secondary-900">
                {selectedEmployee ? 'Edit Expatriate Details' : 'Add Expatriate'}
              </h2>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-secondary-700 mb-1">Employee ID *</label>
                  <Input
                    value={formData.employeeId}
                    onChange={(e) => setFormData({ ...formData, employeeId: e.target.value })}
                    disabled={!!selectedEmployee}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-secondary-700 mb-1">Passport Number *</label>
                  <Input
                    value={formData.passportNumber}
                    onChange={(e) => setFormData({ ...formData, passportNumber: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-secondary-700 mb-1">Passport Issue Date *</label>
                  <Input
                    type="date"
                    value={formData.passportIssueDate.toISOString().split('T')[0]}
                    onChange={(e) => setFormData({ ...formData, passportIssueDate: new Date(e.target.value) })}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-secondary-700 mb-1">Passport Expiry Date *</label>
                  <Input
                    type="date"
                    value={formData.passportExpiryDate.toISOString().split('T')[0]}
                    onChange={(e) => setFormData({ ...formData, passportExpiryDate: new Date(e.target.value) })}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-secondary-700 mb-1">Work Permit Number</label>
                  <Input
                    value={formData.workPermitNumber}
                    onChange={(e) => setFormData({ ...formData, workPermitNumber: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-secondary-700 mb-1">Work Permit Issue Date</label>
                  <Input
                    type="date"
                    value={formData.workPermitIssueDate.toISOString().split('T')[0]}
                    onChange={(e) => setFormData({ ...formData, workPermitIssueDate: new Date(e.target.value) })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-secondary-700 mb-1">Work Permit Expiry Date</label>
                  <Input
                    type="date"
                    value={formData.workPermitExpiryDate.toISOString().split('T')[0]}
                    onChange={(e) => setFormData({ ...formData, workPermitExpiryDate: new Date(e.target.value) })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-secondary-700 mb-1">Visa Type</label>
                  <Input
                    value={formData.visaType}
                    onChange={(e) => setFormData({ ...formData, visaType: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-secondary-700 mb-1">Visa Number</label>
                  <Input
                    value={formData.visaNumber}
                    onChange={(e) => setFormData({ ...formData, visaNumber: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-secondary-700 mb-1">Visa Issue Date</label>
                  <Input
                    type="date"
                    value={formData.visaIssueDate.toISOString().split('T')[0]}
                    onChange={(e) => setFormData({ ...formData, visaIssueDate: new Date(e.target.value) })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-secondary-700 mb-1">Visa Expiry Date</label>
                  <Input
                    type="date"
                    value={formData.visaExpiryDate.toISOString().split('T')[0]}
                    onChange={(e) => setFormData({ ...formData, visaExpiryDate: new Date(e.target.value) })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-secondary-700 mb-1">Visa Status</label>
                  <select
                    value={formData.visaStatus}
                    onChange={(e) => setFormData({ ...formData, visaStatus: e.target.value as any })}
                    className="w-full px-4 py-2 border border-secondary-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  >
                    <option value="active">Active</option>
                    <option value="expired">Expired</option>
                    <option value="pending_renewal">Pending Renewal</option>
                    <option value="under_process">Under Process</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-secondary-700 mb-1">Sponsored By</label>
                  <Input
                    value={formData.sponsoredBy}
                    onChange={(e) => setFormData({ ...formData, sponsoredBy: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-secondary-700 mb-1">Medical Fitness Expiry</label>
                  <Input
                    type="date"
                    value={formData.medicalFitnessExpiry.toISOString().split('T')[0]}
                    onChange={(e) => setFormData({ ...formData, medicalFitnessExpiry: new Date(e.target.value) })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-secondary-700 mb-1">Insurance Expiry</label>
                  <Input
                    type="date"
                    value={formData.insuranceExpiry.toISOString().split('T')[0]}
                    onChange={(e) => setFormData({ ...formData, insuranceExpiry: new Date(e.target.value) })}
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-secondary-700 mb-1">Accommodation Details</label>
                  <textarea
                    value={formData.accommodationDetails}
                    onChange={(e) => setFormData({ ...formData, accommodationDetails: e.target.value })}
                    rows={2}
                    className="w-full px-4 py-2 border border-secondary-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-secondary-700 mb-1">Family Members</label>
                  <textarea
                    value={formData.familyMembers}
                    onChange={(e) => setFormData({ ...formData, familyMembers: e.target.value })}
                    rows={2}
                    className="w-full px-4 py-2 border border-secondary-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-4 border-t border-secondary-200">
                <Button type="button" variant="secondary" onClick={() => setShowModal(false)}>
                  Cancel
                </Button>
                <Button type="submit">
                  {selectedEmployee ? 'Update' : 'Add'} Expatriate
                </Button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Details View */}
      {viewMode === 'details' && selectedDetails && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-secondary-900">Expatriate Details - {selectedEmployee}</h2>
              <Button variant="secondary" onClick={() => setViewMode('list')}>
                Back to List
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="font-semibold text-secondary-900 mb-3">Passport Information</h3>
                <div className="space-y-2 text-sm">
                  <p><span className="text-secondary-600">Number:</span> {selectedDetails.passportNumber}</p>
                  <p><span className="text-secondary-600">Issue Date:</span> {selectedDetails.passportIssueDate.toLocaleDateString()}</p>
                  <p><span className="text-secondary-600">Expiry Date:</span> {selectedDetails.passportExpiryDate.toLocaleDateString()}</p>
                </div>
              </div>
              <div>
                <h3 className="font-semibold text-secondary-900 mb-3">Work Permit Information</h3>
                <div className="space-y-2 text-sm">
                  <p><span className="text-secondary-600">Number:</span> {selectedDetails.workPermitNumber || 'N/A'}</p>
                  <p><span className="text-secondary-600">Issue Date:</span> {selectedDetails.workPermitIssueDate?.toLocaleDateString() || 'N/A'}</p>
                  <p><span className="text-secondary-600">Expiry Date:</span> {selectedDetails.workPermitExpiryDate?.toLocaleDateString() || 'N/A'}</p>
                </div>
              </div>
              <div>
                <h3 className="font-semibold text-secondary-900 mb-3">Visa Information</h3>
                <div className="space-y-2 text-sm">
                  <p><span className="text-secondary-600">Type:</span> {selectedDetails.visaType || 'N/A'}</p>
                  <p><span className="text-secondary-600">Number:</span> {selectedDetails.visaNumber || 'N/A'}</p>
                  <p><span className="text-secondary-600">Issue Date:</span> {selectedDetails.visaIssueDate?.toLocaleDateString() || 'N/A'}</p>
                  <p><span className="text-secondary-600">Expiry Date:</span> {selectedDetails.visaExpiryDate?.toLocaleDateString() || 'N/A'}</p>
                  <p><span className="text-secondary-600">Status:</span> {selectedDetails.visaStatus || 'N/A'}</p>
                </div>
              </div>
              <div>
                <h3 className="font-semibold text-secondary-900 mb-3">Other Information</h3>
                <div className="space-y-2 text-sm">
                  <p><span className="text-secondary-600">Sponsored By:</span> {selectedDetails.sponsoredBy || 'N/A'}</p>
                  <p><span className="text-secondary-600">Medical Fitness Expiry:</span> {selectedDetails.medicalFitnessExpiry?.toLocaleDateString() || 'N/A'}</p>
                  <p><span className="text-secondary-600">Insurance Expiry:</span> {selectedDetails.insuranceExpiry?.toLocaleDateString() || 'N/A'}</p>
                </div>
              </div>
              <div className="md:col-span-2">
                <h3 className="font-semibold text-secondary-900 mb-3">Accommodation Details</h3>
                <p className="text-sm text-secondary-600">{selectedDetails.accommodationDetails || 'N/A'}</p>
              </div>
              <div className="md:col-span-2">
                <h3 className="font-semibold text-secondary-900 mb-3">Family Members</h3>
                <p className="text-sm text-secondary-600">{selectedDetails.familyMembers || 'N/A'}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
