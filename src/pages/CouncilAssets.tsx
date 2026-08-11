import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Package, CheckCircle, Warning, Clock, MagnifyingGlass, Plus, Pencil, ArrowRight, CalendarBlank, User } from '@phosphor-icons/react';
import { Button } from '../components/ui/Button';
import { Card, CardHeader, CardContent } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { 
  getCouncilAssets, 
  createCouncilAsset, 
  updateCouncilAsset, 
  deleteCouncilAsset,
  getCouncilAssetsSummary,
  getAssetAssignments,
  assignAsset,
  returnAsset,
  getEmployeeAssets,
  getOverdueAssignments
} from '../lib/councilAssets';
import type { CouncilAsset, AssetAssignment, AssetType } from '../types';

export const CouncilAssets = () => {
  const [assets, setAssets] = useState<CouncilAsset[]>([]);
  const [assignments, setAssignments] = useState<AssetAssignment[]>([]);
  const [overdueAssignments, setOverdueAssignments] = useState<AssetAssignment[]>([]);
  const [summary, setSummary] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showAssetModal, setShowAssetModal] = useState(false);
  const [showAssignmentModal, setShowAssignmentModal] = useState(false);
  const [selectedAsset, setSelectedAsset] = useState<CouncilAsset | null>(null);
  const [selectedAssignment, setSelectedAssignment] = useState<AssetAssignment | null>(null);
  const [viewMode, setViewMode] = useState<'assets' | 'assignments'>('assets');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');

  const [assetFormData, setAssetFormData] = useState({
    assetCode: '',
    name: '',
    type: 'laptop' as AssetType,
    category: '',
    serialNumber: '',
    purchaseDate: new Date(),
    purchaseCost: 0,
    location: '',
    condition: 'good',
  });

  const [assignmentFormData, setAssignmentFormData] = useState({
    assetId: '',
    employeeId: '',
    employeeName: '',
    assignedDate: new Date(),
    expectedReturnDate: new Date(),
    notes: '',
  });

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const [assetsData, assignmentsData, overdueData, summaryData] = await Promise.all([
        getCouncilAssets(),
        getAssetAssignments(),
        getOverdueAssignments(),
        getCouncilAssetsSummary(),
      ]);
      setAssets(assetsData);
      setAssignments(assignmentsData);
      setOverdueAssignments(overdueData);
      setSummary(summaryData);
    } catch (error) {
      console.error('Error loading council assets data:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleAssetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (selectedAsset) {
        await updateCouncilAsset(selectedAsset.id || '', assetFormData);
      } else {
        await createCouncilAsset(assetFormData);
      }
      setShowAssetModal(false);
      setAssetFormData({
        assetCode: '',
        name: '',
        type: 'laptop',
        category: '',
        serialNumber: '',
        purchaseDate: new Date(),
        purchaseCost: 0,
        location: '',
        condition: 'good',
      });
      setSelectedAsset(null);
      loadData();
    } catch (error) {
      console.error('Error saving council asset:', error);
    }
  };

  const handleAssignmentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await assignAsset(assignmentFormData);
      setShowAssignmentModal(false);
      setAssignmentFormData({
        assetId: '',
        employeeId: '',
        employeeName: '',
        assignedDate: new Date(),
        expectedReturnDate: new Date(),
        notes: '',
      });
      loadData();
    } catch (error) {
      console.error('Error assigning asset:', error);
    }
  };

  const handleReturnAsset = async (assignmentId: string, returnCondition: string) => {
    try {
      await returnAsset(assignmentId, returnCondition);
      loadData();
    } catch (error) {
      console.error('Error returning asset:', error);
    }
  };

  const handleEditAsset = (asset: CouncilAsset) => {
    setSelectedAsset(asset);
    setAssetFormData({
      assetCode: asset.assetCode,
      name: asset.name,
      type: asset.type,
      category: asset.category,
      serialNumber: asset.serialNumber || '',
      purchaseDate: asset.purchaseDate,
      purchaseCost: asset.purchaseCost,
      location: asset.location,
      condition: asset.condition,
    });
    setShowAssetModal(true);
  };

  const handleDeleteAsset = async (assetId: string) => {
    if (!confirm('Are you sure you want to delete this asset?')) return;
    
    try {
      await deleteCouncilAsset(assetId);
      loadData();
    } catch (error) {
      console.error('Error deleting asset:', error);
    }
  };

  const handleAssignAsset = (asset: CouncilAsset) => {
    setAssignmentFormData({
      ...assignmentFormData,
      assetId: asset.id || '',
    });
    setShowAssignmentModal(true);
  };

  const filteredAssets = assets.filter(asset => {
    const matchesSearch = asset.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         asset.assetCode.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === 'all' || asset.type === filterType;
    const matchesStatus = filterStatus === 'all' || asset.status === filterStatus;
    return matchesSearch && matchesType && matchesStatus;
  });

  const filteredAssignments = assignments.filter(assignment => {
    const matchesSearch = assignment.employeeName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || assignment.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available': return 'text-green-600 bg-green-100';
      case 'assigned': return 'text-blue-600 bg-blue-100';
      case 'maintenance': return 'text-yellow-600 bg-yellow-100';
      case 'retired': return 'text-gray-600 bg-gray-100';
      case 'active': return 'text-blue-600 bg-blue-100';
      case 'returned': return 'text-green-600 bg-green-100';
      case 'overdue': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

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
          <h1 className="text-3xl font-bold text-secondary-900">Council Assets</h1>
          <p className="text-secondary-600 mt-1">Manage council assets, assignments, and returns</p>
        </div>
        <div className="flex gap-2">
          <Button 
            variant={viewMode === 'assets' ? 'primary' : 'secondary'}
            onClick={() => setViewMode('assets')}
          >
            Assets
          </Button>
          <Button 
            variant={viewMode === 'assignments' ? 'primary' : 'secondary'}
            onClick={() => setViewMode('assignments')}
          >
            Assignments
          </Button>
          {viewMode === 'assets' && (
            <Button onClick={() => { setSelectedAsset(null); setShowAssetModal(true); }}>
              <Plus className="w-5 h-5 mr-2" />
              Add Asset
            </Button>
          )}
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-secondary-600">Total Assets</p>
                <p className="text-3xl font-bold text-secondary-900">{summary?.totalAssets || 0}</p>
              </div>
              <Package className="w-6 h-6 text-primary-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-secondary-600">Available</p>
                <p className="text-3xl font-bold text-green-600">{summary?.availableAssets || 0}</p>
              </div>
              <CheckCircle className="w-6 h-6 text-green-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-secondary-600">Assigned</p>
                <p className="text-3xl font-bold text-blue-600">{summary?.assignedAssets || 0}</p>
              </div>
              <User className="w-6 h-6 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-secondary-600">Maintenance</p>
                <p className="text-3xl font-bold text-yellow-600">{summary?.maintenanceAssets || 0}</p>
              </div>
              <AlertTriangle className="w-6 h-6 text-yellow-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-secondary-600">Total Assignments</p>
                <p className="text-3xl font-bold text-secondary-900">{summary?.totalAssignments || 0}</p>
              </div>
              <ArrowRight className="w-6 h-6 text-primary-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-secondary-600">Overdue</p>
                <p className="text-3xl font-bold text-red-600">{summary?.overdueAssignments || 0}</p>
              </div>
              <Clock className="w-6 h-6 text-red-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Overdue Assignments Alert */}
      {overdueAssignments.length > 0 && (
        <Card className="border-red-200 bg-red-50">
          <CardHeader>
            <h2 className="text-lg font-semibold text-red-900">Overdue Assignments Alert</h2>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {overdueAssignments.slice(0, 5).map((assignment) => (
                <div key={assignment.id} className="flex items-center justify-between p-3 bg-white rounded-lg">
                  <div>
                    <p className="font-medium text-secondary-900">{assignment.employeeName}</p>
                    <p className="text-sm text-secondary-600">Asset ID: {assignment.assetId}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-red-600">Overdue</p>
                    <p className="text-xs text-secondary-500">Due: {assignment.expectedReturnDate?.toLocaleDateString()}</p>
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
                placeholder={viewMode === 'assets' ? 'Search by asset name or code...' : 'Search by employee name...'}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                icon={<Search className="w-5 h-5" />}
              />
            </div>
            <div className="flex gap-2">
              {viewMode === 'assets' && (
                <>
                  <select
                    value={filterType}
                    onChange={(e) => setFilterType(e.target.value)}
                    className="px-4 py-2 border border-secondary-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  >
                    <option value="all">All Types</option>
                    <option value="laptop">Laptop</option>
                    <option value="phone">Phone</option>
                    <option value="tablet">Tablet</option>
                    <option value="vehicle">Vehicle</option>
                    <option value="tools">Tools</option>
                    <option value="uniform">Uniform</option>
                    <option value="equipment">Equipment</option>
                    <option value="other">Other</option>
                  </select>
                  <select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    className="px-4 py-2 border border-secondary-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  >
                    <option value="all">All Status</option>
                    <option value="available">Available</option>
                    <option value="assigned">Assigned</option>
                    <option value="maintenance">Maintenance</option>
                    <option value="retired">Retired</option>
                  </select>
                </>
              )}
              {viewMode === 'assignments' && (
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="px-4 py-2 border border-secondary-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="all">All Status</option>
                  <option value="active">Active</option>
                  <option value="returned">Returned</option>
                  <option value="overdue">Overdue</option>
                </select>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Assets View */}
      {viewMode === 'assets' && (
        <Card>
          <CardHeader>
            <h2 className="text-lg font-semibold text-secondary-900">Assets ({filteredAssets.length})</h2>
          </CardHeader>
          <CardContent>
            {filteredAssets.length === 0 ? (
              <p className="text-sm text-secondary-500">No assets found.</p>
            ) : (
              <div className="space-y-3">
                {filteredAssets.map((asset) => (
                  <motion.div
                    key={asset.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-4 border border-secondary-200 rounded-lg bg-secondary-50 hover:bg-secondary-100 transition-colors"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3">
                          <h3 className="font-semibold text-secondary-900">{asset.name}</h3>
                          <span className="px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-700">
                            {asset.assetCode}
                          </span>
                          <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(asset.status)}`}>
                            {asset.status}
                          </span>
                          <span className="px-2 py-1 text-xs font-semibold rounded-full bg-purple-100 text-purple-700">
                            {asset.type}
                          </span>
                        </div>
                        <div className="mt-2 grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <p className="text-secondary-600">Category: {asset.category}</p>
                            <p className="text-secondary-600">Serial: {asset.serialNumber || 'N/A'}</p>
                          </div>
                          <div>
                            <p className="text-secondary-600">Location: {asset.location}</p>
                            <p className="text-secondary-600">Condition: {asset.condition}</p>
                          </div>
                        </div>
                        <div className="mt-2 text-sm">
                          <p className="text-secondary-600">Purchase: {asset.purchaseDate.toLocaleDateString()} - ${asset.purchaseCost}</p>
                          {asset.currentAssignee && (
                            <p className="text-secondary-600">Assigned to: {asset.currentAssignee}</p>
                          )}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        {asset.status === 'available' && (
                          <Button size="sm" variant="secondary" onClick={() => handleAssignAsset(asset)}>
                            <ArrowRight size={16} weight="regular" />
                          </Button>
                        )}
                        <Button size="sm" variant="secondary" onClick={() => handleEditAsset(asset)}>
                          <Pencil size={16} weight="regular" />
                        </Button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Assignments View */}
      {viewMode === 'assignments' && (
        <Card>
          <CardHeader>
            <h2 className="text-lg font-semibold text-secondary-900">Assignments ({filteredAssignments.length})</h2>
          </CardHeader>
          <CardContent>
            {filteredAssignments.length === 0 ? (
              <p className="text-sm text-secondary-500">No assignments found.</p>
            ) : (
              <div className="space-y-3">
                {filteredAssignments.map((assignment) => (
                  <motion.div
                    key={assignment.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-4 border border-secondary-200 rounded-lg bg-secondary-50 hover:bg-secondary-100 transition-colors"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3">
                          <h3 className="font-semibold text-secondary-900">{assignment.employeeName}</h3>
                          <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(assignment.status)}`}>
                            {assignment.status}
                          </span>
                        </div>
                        <div className="mt-2 grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <p className="text-secondary-600">Asset ID: {assignment.assetId}</p>
                            <p className="text-secondary-600">Assigned by: {assignment.assignedBy}</p>
                          </div>
                          <div>
                            <p className="text-secondary-600">Assigned: {assignment.assignedDate.toLocaleDateString()}</p>
                            {assignment.expectedReturnDate && (
                              <p className="text-secondary-600">Due: {assignment.expectedReturnDate.toLocaleDateString()}</p>
                            )}
                          </div>
                        </div>
                        {assignment.notes && (
                          <p className="mt-2 text-sm text-secondary-600">Notes: {assignment.notes}</p>
                        )}
                      </div>
                      <div className="flex gap-2">
                        {assignment.status === 'active' && (
                          <Button 
                            size="sm" 
                            variant="secondary" 
                            onClick={() => {
                              const condition = prompt('Enter return condition (good/fair/poor):', 'good');
                              if (condition) handleReturnAsset(assignment.id || '', condition);
                            }}
                          >
                            Return
                          </Button>
                        )}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Add/Edit Asset Modal */}
      {showAssetModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto"
          >
            <div className="p-6 border-b border-secondary-200">
              <h2 className="text-xl font-bold text-secondary-900">
                {selectedAsset ? 'Edit Asset' : 'Add Asset'}
              </h2>
            </div>
            <form onSubmit={handleAssetSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-1">Asset Code *</label>
                <Input
                  value={assetFormData.assetCode}
                  onChange={(e) => setAssetFormData({ ...assetFormData, assetCode: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-1">Name *</label>
                <Input
                  value={assetFormData.name}
                  onChange={(e) => setAssetFormData({ ...assetFormData, name: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-1">Type *</label>
                <select
                  value={assetFormData.type}
                  onChange={(e) => setAssetFormData({ ...assetFormData, type: e.target.value as AssetType })}
                  className="w-full px-4 py-2 border border-secondary-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  required
                >
                  <option value="laptop">Laptop</option>
                  <option value="phone">Phone</option>
                  <option value="tablet">Tablet</option>
                  <option value="vehicle">Vehicle</option>
                  <option value="tools">Tools</option>
                  <option value="uniform">Uniform</option>
                  <option value="equipment">Equipment</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-1">Category *</label>
                <Input
                  value={assetFormData.category}
                  onChange={(e) => setAssetFormData({ ...assetFormData, category: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-1">Serial Number</label>
                <Input
                  value={assetFormData.serialNumber}
                  onChange={(e) => setAssetFormData({ ...assetFormData, serialNumber: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-1">Purchase Date *</label>
                <Input
                  type="date"
                  value={assetFormData.purchaseDate.toISOString().split('T')[0]}
                  onChange={(e) => setAssetFormData({ ...assetFormData, purchaseDate: new Date(e.target.value) })}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-1">Purchase Cost *</label>
                <Input
                  type="number"
                  value={assetFormData.purchaseCost}
                  onChange={(e) => setAssetFormData({ ...assetFormData, purchaseCost: parseFloat(e.target.value) })}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-1">Location *</label>
                <Input
                  value={assetFormData.location}
                  onChange={(e) => setAssetFormData({ ...assetFormData, location: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-1">Condition *</label>
                <select
                  value={assetFormData.condition}
                  onChange={(e) => setAssetFormData({ ...assetFormData, condition: e.target.value })}
                  className="w-full px-4 py-2 border border-secondary-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  required
                >
                  <option value="new">New</option>
                  <option value="good">Good</option>
                  <option value="fair">Fair</option>
                  <option value="poor">Poor</option>
                </select>
              </div>
              <div className="flex justify-end gap-3 pt-4 border-t border-secondary-200">
                <Button type="button" variant="secondary" onClick={() => setShowAssetModal(false)}>
                  Cancel
                </Button>
                <Button type="submit">
                  {selectedAsset ? 'Update' : 'Add'} Asset
                </Button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Assign Asset Modal */}
      {showAssignmentModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl shadow-xl w-full max-w-lg"
          >
            <div className="p-6 border-b border-secondary-200">
              <h2 className="text-xl font-bold text-secondary-900">Assign Asset</h2>
            </div>
            <form onSubmit={handleAssignmentSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-1">Employee ID *</label>
                <Input
                  value={assignmentFormData.employeeId}
                  onChange={(e) => setAssignmentFormData({ ...assignmentFormData, employeeId: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-1">Employee Name *</label>
                <Input
                  value={assignmentFormData.employeeName}
                  onChange={(e) => setAssignmentFormData({ ...assignmentFormData, employeeName: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-1">Assigned Date *</label>
                <Input
                  type="date"
                  value={assignmentFormData.assignedDate.toISOString().split('T')[0]}
                  onChange={(e) => setAssignmentFormData({ ...assignmentFormData, assignedDate: new Date(e.target.value) })}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-1">Expected Return Date</label>
                <Input
                  type="date"
                  value={assignmentFormData.expectedReturnDate.toISOString().split('T')[0]}
                  onChange={(e) => setAssignmentFormData({ ...assignmentFormData, expectedReturnDate: new Date(e.target.value) })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-1">Notes</label>
                <textarea
                  value={assignmentFormData.notes}
                  onChange={(e) => setAssignmentFormData({ ...assignmentFormData, notes: e.target.value })}
                  rows={2}
                  className="w-full px-4 py-2 border border-secondary-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
              <div className="flex justify-end gap-3 pt-4 border-t border-secondary-200">
                <Button type="button" variant="secondary" onClick={() => setShowAssignmentModal(false)}>
                  Cancel
                </Button>
                <Button type="submit">
                  Assign Asset
                </Button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};
