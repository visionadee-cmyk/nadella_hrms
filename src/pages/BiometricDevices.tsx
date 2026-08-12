import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Fingerprint, WifiHigh, WifiSlash, ArrowClockwise, Plus, Pencil, Trash, Pulse, Gear } from '@phosphor-icons/react';
import { Button } from '../components/ui/Button';
import { Card, CardHeader, CardContent } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { 
  getBiometricDevices, 
  createBiometricDevice, 
  updateBiometricDevice, 
  deleteBiometricDevice,
  syncAllDevices
} from '../lib/biometric';
import type { BiometricDevice, BiometricDeviceType } from '../types';

export const BiometricDevices = () => {
  const [devices, setDevices] = useState<BiometricDevice[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [selectedDevice, setSelectedDevice] = useState<BiometricDevice | null>(null);
  const [syncResults, setSyncResults] = useState<any[]>([]);
  const [showSyncResults, setShowSyncResults] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    deviceType: 'zkteco' as BiometricDeviceType,
    ipAddress: '',
    port: 4370,
    location: '',
  });

  const loadDevices = useCallback(async () => {
    try {
      setLoading(true);
      const devicesData = await getBiometricDevices();
      setDevices(devicesData);
    } catch (error) {
      console.error('Error loading biometric devices:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDevices();
  }, [loadDevices]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (selectedDevice) {
        await updateBiometricDevice(selectedDevice.id, formData);
      } else {
        await createBiometricDevice({
          ...formData,
          status: 'offline',
        });
      }
      setShowModal(false);
      setFormData({
        name: '',
        deviceType: 'zkteco',
        ipAddress: '',
        port: 4370,
        location: '',
      });
      setSelectedDevice(null);
      loadDevices();
    } catch (error) {
      console.error('Error saving biometric device:', error);
    }
  };

  const handleSyncAll = async () => {
    try {
      setSyncing(true);
      const results = await syncAllDevices();
      setSyncResults(results);
      setShowSyncResults(true);
      loadDevices();
    } catch (error) {
      console.error('Error syncing devices:', error);
    } finally {
      setSyncing(false);
    }
  };

  const handleEdit = (device: BiometricDevice) => {
    setSelectedDevice(device);
    setFormData({
      name: device.name,
      deviceType: device.deviceType,
      ipAddress: device.ipAddress,
      port: device.port,
      location: device.location,
    });
    setShowModal(true);
  };

  const handleDelete = async (deviceId: string) => {
    if (!confirm('Are you sure you want to delete this biometric device?')) return;
    
    try {
      await deleteBiometricDevice(deviceId);
      loadDevices();
    } catch (error) {
      console.error('Error deleting biometric device:', error);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online': return 'text-green-600 bg-green-100';
      case 'offline': return 'text-red-600 bg-red-100';
      case 'maintenance': return 'text-yellow-600 bg-yellow-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getDeviceTypeLabel = (type: BiometricDeviceType) => {
    switch (type) {
      case 'zkteco': return 'ZKTeco';
      case 'suprema': return 'Suprema';
      case 'hikvision': return 'Hikvision';
      default: return 'Other';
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
          <h1 className="text-3xl font-bold text-secondary-900">Biometric Devices</h1>
          <p className="text-secondary-600 mt-1">Manage fingerprint attendance devices and sync attendance logs</p>
        </div>
        <div className="flex gap-2">
          <Button 
            variant="secondary" 
            onClick={handleSyncAll}
            loading={syncing}
          >
            <ArrowClockwise size={20} weight="regular" className="mr-2" />
            Sync All Devices
          </Button>
          <Button onClick={() => { setSelectedDevice(null); setShowModal(true); }}>
            <Plus size={20} weight="regular" className="mr-2" />
            Add Device
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-secondary-600">Total Devices</p>
                <p className="text-3xl font-bold text-secondary-900">{devices.length}</p>
              </div>
              <Fingerprint className="w-6 h-6 text-primary-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-secondary-600">Online</p>
                <p className="text-3xl font-bold text-green-600">{devices.filter(d => d.status === 'online').length}</p>
              </div>
              <WifiHigh size={24} weight="regular" className="text-green-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-secondary-600">Offline</p>
                <p className="text-3xl font-bold text-red-600">{devices.filter(d => d.status === 'offline').length}</p>
              </div>
              <WifiSlash size={24} weight="regular" className="text-red-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-secondary-600">Maintenance</p>
                <p className="text-3xl font-bold text-yellow-600">{devices.filter(d => d.status === 'maintenance').length}</p>
              </div>
              <Gear size={24} weight="regular" className="text-yellow-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Sync Results */}
      {showSyncResults && (
        <Card className="border-blue-200 bg-blue-50">
          <CardHeader>
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-blue-900">Sync Results</h2>
              <Button variant="secondary" size="sm" onClick={() => setShowSyncResults(false)}>
                Close
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {syncResults.map((result, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-white rounded-lg">
                  <div className="flex items-center gap-3">
                    {result.success ? (
                      <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                        <Pulse size={16} weight="regular" className="text-green-600" />
                      </div>
                    ) : (
                      <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center">
                        <WifiSlash size={16} weight="regular" className="text-red-600" />
                      </div>
                    )}
                    <div>
                      <p className="font-medium text-secondary-900">Device ID: {result.deviceId}</p>
                      {result.error && <p className="text-sm text-red-600">{result.error}</p>}
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-secondary-900">
                      {result.success ? `${result.logsCount} logs synced` : 'Failed'}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Devices List */}
      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold text-secondary-900">Devices ({devices.length})</h2>
        </CardHeader>
        <CardContent>
          {devices.length === 0 ? (
            <p className="text-sm text-secondary-500">No biometric devices configured.</p>
          ) : (
            <div className="space-y-3">
              {devices.map((device) => (
                <motion.div
                  key={device.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-4 border border-secondary-200 rounded-lg bg-secondary-50 hover:bg-secondary-100 transition-colors"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3">
                        <h3 className="font-semibold text-secondary-900">{device.name}</h3>
                        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(device.status)}`}>
                          {device.status}
                        </span>
                        <span className="px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-700">
                          {getDeviceTypeLabel(device.deviceType)}
                        </span>
                      </div>
                      <div className="mt-2 grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <p className="text-secondary-600">IP Address: {device.ipAddress}</p>
                          <p className="text-secondary-600">Port: {device.port}</p>
                        </div>
                        <div>
                          <p className="text-secondary-600">Location: {device.location}</p>
                          {device.lastSync && (
                            <p className="text-secondary-600">Last Sync: {device.lastSync.toLocaleString()}</p>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" variant="secondary">
                        <Pulse size={16} weight="regular" />
                      </Button>
                      <Button size="sm" variant="secondary" onClick={() => handleEdit(device)}>
                        <Pencil size={16} weight="regular" />
                      </Button>
                      <Button size="sm" variant="secondary" onClick={() => handleDelete(device.id)}>
                        <Trash size={16} weight="regular" />
                      </Button>
                    </div>
                  </div>
                </motion.div>
              ))}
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
            className="bg-white rounded-2xl shadow-xl w-full max-w-lg"
          >
            <div className="p-6 border-b border-secondary-200">
              <h2 className="text-xl font-bold text-secondary-900">
                {selectedDevice ? 'Edit Device' : 'Add Device'}
              </h2>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-1">Device Name *</label>
                <Input
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-1">Device Type *</label>
                <select
                  value={formData.deviceType}
                  onChange={(e) => setFormData({ ...formData, deviceType: e.target.value as BiometricDeviceType })}
                  className="w-full px-4 py-2 border border-secondary-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  required
                >
                  <option value="zkteco">ZKTeco</option>
                  <option value="suprema">Suprema</option>
                  <option value="hikvision">Hikvision</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-1">IP Address *</label>
                <Input
                  value={formData.ipAddress}
                  onChange={(e) => setFormData({ ...formData, ipAddress: e.target.value })}
                  placeholder="192.168.1.100"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-1">Port *</label>
                <Input
                  type="number"
                  value={formData.port?.toString() || ''}
                  onChange={(e) => setFormData({ ...formData, port: parseInt(e.target.value) })}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-1">Location *</label>
                <Input
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  placeholder="Main Entrance"
                  required
                />
              </div>
              <div className="flex justify-end gap-3 pt-4 border-t border-secondary-200">
                <Button type="button" variant="secondary" onClick={() => setShowModal(false)}>
                  Cancel
                </Button>
                <Button type="submit">
                  {selectedDevice ? 'Update' : 'Add'} Device
                </Button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};
