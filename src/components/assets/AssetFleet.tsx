import React, { useState, useMemo } from 'react';
import { useHrAsset, CapitalAsset, EnterpriseVehicle } from '../../context/HrAssetContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { useToast } from '../ui/Toast';
import { 
  HardDrive, Truck, Search, Plus, Calendar, Settings, 
  Trash2, RefreshCw, DollarSign, Wrench, ShieldAlert, Navigation, Fuel, MapPin, Gauge 
} from 'lucide-react';
import { motion } from 'motion/react';

export const AssetFleet: React.FC = () => {
  const { 
    assets, 
    vehicles, 
    employees, 
    addAsset, 
    assignAsset, 
    releaseAsset, 
    updateAssetCondition, 
    triggerAssetMaintenance, 
    addFuelLog, 
    addVehicleTrip, 
    updateVehicleStatus 
  } = useHrAsset();
  
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<'assets' | 'vehicles'>('assets');

  // Asset Search/Filters
  const [assetSearch, setAssetSearch] = useState('');
  const [assetTypeFilter, setAssetTypeFilter] = useState('All');
  const [assetCondFilter, setAssetCondFilter] = useState('All');
  const [selectedAsset, setSelectedAsset] = useState<CapitalAsset | null>(null);

  // Vehicle Search/Filters
  const [selectedVehicle, setSelectedVehicle] = useState<EnterpriseVehicle | null>(null);

  // Maintenance Form State
  const [isMaintOpen, setIsMaintOpen] = useState(false);
  const [maintForm, setMaintForm] = useState({
    cost: 2500,
    details: '',
    tech: 'Balaji Servicers'
  });

  // New Fuel Log State
  const [isFuelOpen, setIsFuelOpen] = useState(false);
  const [fuelForm, setFuelForm] = useState({
    odometer: 25000,
    litres: 40,
    amount: 3800
  });

  // New Trip State
  const [isTripOpen, setIsTripOpen] = useState(false);
  const [tripForm, setTripForm] = useState({
    route: 'Mumbai Warehouse to Chennai Terminal',
    distance: 1250,
    status: 'Scheduled' as 'Scheduled' | 'In Progress' | 'Completed'
  });

  // New Asset State
  const [isAddAssetOpen, setIsAddAssetOpen] = useState(false);
  const [newAssetForm, setNewAssetForm] = useState({
    name: '',
    type: 'Laptop' as CapitalAsset['type'],
    serialNumber: '',
    purchaseCost: 45000,
    warrantyExpiry: '2029-12-31',
    amcExpiry: '2027-06-30',
    location: 'Mumbai Headquarters',
    condition: 'Excellent' as CapitalAsset['condition'],
    depreciationRate: 20,
    maintenanceSchedule: 'Quarterly' as CapitalAsset['maintenanceSchedule']
  });

  // Filtered Assets (200 records)
  const filteredAssets = useMemo(() => {
    return assets.filter(a => {
      const matchesSearch = 
        a.name.toLowerCase().includes(assetSearch.toLowerCase()) ||
        a.serialNumber.toLowerCase().includes(assetSearch.toLowerCase()) ||
        (a.currentOwnerName?.toLowerCase().includes(assetSearch.toLowerCase()) || false);

      const matchesType = assetTypeFilter === 'All' || a.type === assetTypeFilter;
      const matchesCond = assetCondFilter === 'All' || a.condition === assetCondFilter;

      return matchesSearch && matchesType && matchesCond;
    }).slice(0, 15); // Show top 15 matching items for speed and clarity
  }, [assets, assetSearch, assetTypeFilter, assetCondFilter]);

  // Handle asset submission
  const handleAddAssetSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAssetForm.name || !newAssetForm.serialNumber) {
      showToast('Validation Error', 'Asset details cannot be empty.', 'warning');
      return;
    }

    addAsset({
      name: newAssetForm.name,
      type: newAssetForm.type,
      serialNumber: newAssetForm.serialNumber,
      purchaseDate: new Date().toISOString().split('T')[0],
      purchaseCost: Number(newAssetForm.purchaseCost),
      warrantyExpiry: newAssetForm.warrantyExpiry,
      amcExpiry: newAssetForm.amcExpiry,
      location: newAssetForm.location,
      condition: newAssetForm.condition,
      depreciationRate: Number(newAssetForm.depreciationRate),
      maintenanceSchedule: newAssetForm.maintenanceSchedule
    });

    setIsAddAssetOpen(false);
    setNewAssetForm({
      name: '',
      type: 'Laptop',
      serialNumber: '',
      purchaseCost: 45000,
      warrantyExpiry: '2029-12-31',
      amcExpiry: '2027-06-30',
      location: 'Mumbai Headquarters',
      condition: 'Excellent',
      depreciationRate: 20,
      maintenanceSchedule: 'Quarterly'
    });
  };

  // Handle Maintenance Logging
  const handleMaintenanceSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAsset || !maintForm.details) return;

    triggerAssetMaintenance(selectedAsset.id, maintForm.cost, maintForm.details, maintForm.tech);
    
    // Sync UI selection state
    const refreshed = assets.find(a => a.id === selectedAsset.id);
    if (refreshed) {
      setSelectedAsset({
        ...refreshed,
        condition: 'Excellent',
        maintenanceHistory: [{
          id: `MNT-new`,
          date: new Date().toISOString().split('T')[0],
          cost: maintForm.cost,
          serviceDetails: maintForm.details,
          technician: maintForm.tech
        }, ...refreshed.maintenanceHistory]
      });
    }

    setIsMaintOpen(false);
    setMaintForm({ cost: 2500, details: '', tech: 'Balaji Servicers' });
  };

  // Handle Fuel Submit
  const handleFuelSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedVehicle) return;

    addFuelLog(selectedVehicle.id, fuelForm.odometer, fuelForm.litres, fuelForm.amount);

    // Sync selected
    const refreshed = vehicles.find(v => v.id === selectedVehicle.id);
    if (refreshed) {
      setSelectedVehicle({
        ...refreshed,
        fuelLogs: [{
          id: 'FL-new',
          date: new Date().toISOString().split('T')[0],
          odometer: fuelForm.odometer,
          litres: fuelForm.litres,
          amount: fuelForm.amount
        }, ...refreshed.fuelLogs]
      });
    }

    setIsFuelOpen(false);
  };

  // Handle Trip Submit
  const handleTripSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedVehicle) return;

    addVehicleTrip(selectedVehicle.id, tripForm.route, tripForm.distance, tripForm.status);

    const refreshed = vehicles.find(v => v.id === selectedVehicle.id);
    if (refreshed) {
      setSelectedVehicle({
        ...refreshed,
        trips: [{
          id: 'TRP-new',
          date: new Date().toISOString().split('T')[0],
          route: tripForm.route,
          distance: tripForm.distance,
          driver: refreshed.driverName,
          status: tripForm.status
        }, ...refreshed.trips]
      });
    }

    setIsTripOpen(false);
  };

  // Depreciation helper (Straight Line Depreciation model)
  const calculateDepreciation = (asset: CapitalAsset) => {
    const purchaseYear = new Date(asset.purchaseDate).getFullYear();
    const currentYear = 2026;
    const age = Math.max(1, currentYear - purchaseYear);
    
    // Diminishing value depreciation loop
    let currentValue = asset.purchaseCost;
    for (let i = 0; i < age; i++) {
      currentValue = currentValue - (currentValue * (asset.depreciationRate / 100));
    }
    const accumulated = asset.purchaseCost - currentValue;

    return {
      age,
      currentValue: Math.round(currentValue),
      accumulated: Math.round(accumulated)
    };
  };

  const getCondBadge = (cond: CapitalAsset['condition']) => {
    switch (cond) {
      case 'Excellent':
        return <Badge variant="success">Excellent</Badge>;
      case 'Good':
        return <Badge variant="info">Good Condition</Badge>;
      case 'Needs Repair':
        return <Badge variant="warning">Needs Maintenance</Badge>;
      case 'Critical':
        return <Badge variant="error">Critical Failure</Badge>;
      default:
        return <Badge variant="neutral">{cond}</Badge>;
    }
  };

  return (
    <div className="space-y-6 text-left">
      {/* Top Banner and Tabs */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-black text-slate-900 dark:text-white">Capital Equipment & Fleet Registry</h2>
          <p className="text-xs text-slate-400">Track company assets, depreciation vectors, preventive AMC schedules, and cargo vehicle logs</p>
        </div>

        <div className="flex gap-2 bg-slate-100 dark:bg-slate-900 p-1 rounded-md self-start md:self-auto">
          <button 
            className={`px-4 py-1.5 text-xs font-bold rounded-md transition-colors ${activeTab === 'assets' ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm' : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'}`}
            onClick={() => {
              setActiveTab('assets');
              setSelectedVehicle(null);
            }}
          >
            Capital Assets ({assets.length})
          </button>
          <button 
            className={`px-4 py-1.5 text-xs font-bold rounded-md transition-colors ${activeTab === 'vehicles' ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm' : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'}`}
            onClick={() => {
              setActiveTab('vehicles');
              setSelectedAsset(null);
            }}
          >
            Vehicle Fleet ({vehicles.length})
          </button>
        </div>
      </div>

      {activeTab === 'assets' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Assets Ledger */}
          <div className="lg:col-span-2 space-y-4">
            {/* Asset Filters */}
            <Card variant="glass" className="p-4 grid grid-cols-1 md:grid-cols-3 gap-3.5">
              <div className="relative">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search assets, serials..."
                  className="w-full pl-9 pr-4 py-1.5 text-xs rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 focus:outline-none focus:border-blue-500 text-slate-800 dark:text-white"
                  value={assetSearch}
                  onChange={(e) => setAssetSearch(e.target.value)}
                />
              </div>

              <select
                className="w-full px-3 py-1.5 text-xs rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-white"
                value={assetTypeFilter}
                onChange={(e) => setAssetTypeFilter(e.target.value)}
              >
                <option value="All">All Types</option>
                <option value="Laptop">Laptops</option>
                <option value="Desktop">Desktops</option>
                <option value="Mobile">Mobiles</option>
                <option value="Furniture">Furniture</option>
                <option value="Vehicle">Vehicles (Internal)</option>
                <option value="Machinery">Warehouse Machinery</option>
                <option value="Barcode Scanner">Barcode Scanners</option>
              </select>

              <select
                className="w-full px-3 py-1.5 text-xs rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-white"
                value={assetCondFilter}
                onChange={(e) => setAssetCondFilter(e.target.value)}
              >
                <option value="All">All Conditions</option>
                <option value="Excellent">Excellent</option>
                <option value="Good">Good</option>
                <option value="Needs Repair">Needs Repair</option>
                <option value="Critical">Critical</option>
              </select>
            </Card>

            {/* Assets Table */}
            <Card variant="default" className="overflow-hidden">
              <CardHeader className="flex flex-row items-center justify-between pb-4">
                <div>
                  <CardTitle className="text-sm">Corporate Asset Catalog</CardTitle>
                  <CardDescription>Comprehensive ledger listing 200 high-fidelity equipment registers</CardDescription>
                </div>
                <Button variant="primary" size="sm" onClick={() => setIsAddAssetOpen(true)}>
                  <Plus className="w-4 h-4 mr-1" />
                  Add Equipment
                </Button>
              </CardHeader>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 dark:bg-slate-900 text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100 dark:border-slate-900">
                        <th className="px-6 py-3">Asset</th>
                        <th className="px-6 py-3">Serial No</th>
                        <th className="px-6 py-3">Possession</th>
                        <th className="px-6 py-3">Condition</th>
                        <th className="px-6 py-3 text-right">Value (INR)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-900 text-xs">
                      {filteredAssets.map((asset) => (
                        <tr 
                          key={asset.id} 
                          className={`hover:bg-slate-50/50 dark:hover:bg-slate-900/10 cursor-pointer transition-colors ${selectedAsset?.id === asset.id ? 'bg-blue-50/25 dark:bg-blue-900/5' : ''}`}
                          onClick={() => setSelectedAsset(asset)}
                        >
                          <td className="px-6 py-3.5">
                            <span className="font-bold text-slate-800 dark:text-white block">{asset.name}</span>
                            <span className="text-[10px] text-slate-400 block">{asset.location}</span>
                          </td>
                          <td className="px-6 py-3.5 font-mono text-slate-500">{asset.serialNumber}</td>
                          <td className="px-6 py-3.5">
                            {asset.currentOwnerName ? (
                              <Badge variant="info">{asset.currentOwnerName}</Badge>
                            ) : (
                              <Badge variant="neutral">Unassigned / Yard</Badge>
                            )}
                          </td>
                          <td className="px-6 py-3.5">{getCondBadge(asset.condition)}</td>
                          <td className="px-6 py-3.5 text-right font-mono font-bold text-slate-700 dark:text-slate-300">₹{asset.purchaseCost.toLocaleString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Asset Workspace */}
          <div className="space-y-6">
            {selectedAsset ? (
              <Card variant="default">
                <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-900">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs text-slate-400">{selectedAsset.id}</span>
                    {getCondBadge(selectedAsset.condition)}
                  </div>
                  <CardTitle className="text-base font-black text-slate-800 dark:text-white mt-1.5">{selectedAsset.name}</CardTitle>
                  <CardDescription className="text-xs pt-1">Serial Number: <span className="font-mono">{selectedAsset.serialNumber}</span></CardDescription>
                </CardHeader>

                <CardContent className="pt-4 space-y-5 text-xs">
                  {/* Depreciation Calculator */}
                  <div className="space-y-2 bg-slate-50 dark:bg-slate-900 p-3 rounded border border-slate-100 dark:border-slate-800">
                    <h4 className="font-bold text-[10px] text-slate-400 uppercase tracking-wider flex items-center gap-1">
                      <DollarSign className="w-3.5 h-3.5" /> Book Value & Depreciation (straight-line)
                    </h4>
                    
                    {(() => {
                      const { age, currentValue, accumulated } = calculateDepreciation(selectedAsset);
                      return (
                        <div className="grid grid-cols-2 gap-2.5 pt-1 text-slate-700 dark:text-slate-300">
                          <div>
                            <span className="text-[10px] text-slate-400 block">Acquisition Cost</span>
                            <span className="font-bold">₹{selectedAsset.purchaseCost.toLocaleString()}</span>
                          </div>
                          <div>
                            <span className="text-[10px] text-slate-400 block">Estimated Age</span>
                            <span className="font-bold">{age} year{age > 1 ? 's' : ''}</span>
                          </div>
                          <div>
                            <span className="text-[10px] text-slate-400 block">Diminishing Value</span>
                            <span className="font-bold text-emerald-600 dark:text-emerald-400">₹{currentValue.toLocaleString()}</span>
                          </div>
                          <div>
                            <span className="text-[10px] text-slate-400 block">Accumulated Depr.</span>
                            <span className="font-bold text-rose-500">₹{accumulated.toLocaleString()} ({selectedAsset.depreciationRate}%/yr)</span>
                          </div>
                        </div>
                      );
                    })()}
                  </div>

                  {/* Preventative dates */}
                  <div className="space-y-1.5">
                    <h4 className="font-bold text-[10px] text-slate-400 uppercase tracking-wider">AMC & Warranty Metrics</h4>
                    <div className="space-y-1 text-slate-600 dark:text-slate-300">
                      <div className="flex justify-between">
                        <span>AMC Contract Renewal:</span>
                        <span className="font-mono font-bold text-amber-500">{selectedAsset.amcExpiry}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Original Warranty Cover:</span>
                        <span className="font-mono font-bold text-emerald-500">{selectedAsset.warrantyExpiry}</span>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2 border-t border-slate-100 dark:border-slate-900 pt-3">
                    {selectedAsset.currentOwnerId ? (
                      <Button variant="outline" size="sm" className="flex-1 text-xs" onClick={() => {
                        releaseAsset(selectedAsset.id);
                        setSelectedAsset(prev => prev ? { ...prev, currentOwnerId: undefined, currentOwnerName: undefined } : null);
                      }}>
                        Release Ownership
                      </Button>
                    ) : (
                      <Button variant="outline" size="sm" className="flex-1 text-xs border-blue-500/20 text-blue-600" onClick={() => {
                        assignAsset(selectedAsset.id, 'emp-1'); // Assign to first staff
                        setSelectedAsset(prev => prev ? { ...prev, currentOwnerId: 'emp-1', currentOwnerName: 'Arjun Nair' } : null);
                      }}>
                        Issue to Lead Staff
                      </Button>
                    )}
                    <Button variant="primary" size="sm" className="flex-1 text-xs" onClick={() => setIsMaintOpen(true)}>
                      Log Preventative AMC
                    </Button>
                  </div>

                  {/* Service History list */}
                  <div className="space-y-2 pt-3 border-t border-slate-100 dark:border-slate-900">
                    <h4 className="font-bold text-[10px] text-slate-400 uppercase tracking-wider">Service History logs</h4>
                    {selectedAsset.maintenanceHistory && selectedAsset.maintenanceHistory.length > 0 ? (
                      selectedAsset.maintenanceHistory.map((m, idx) => (
                        <div key={idx} className="bg-slate-50 dark:bg-slate-900 p-2 rounded border border-slate-100 dark:border-slate-800 text-[11px]">
                          <div className="flex justify-between font-bold text-[10px] mb-0.5">
                            <span>{m.technician}</span>
                            <span className="text-emerald-600">₹{m.cost.toLocaleString()}</span>
                          </div>
                          <p className="text-slate-500">{m.serviceDetails}</p>
                          <span className="text-[9px] text-slate-400 font-mono block mt-1">{m.date}</span>
                        </div>
                      ))
                    ) : (
                      <p className="text-[10px] text-slate-400 italic">No historical breakdowns logged.</p>
                    )}
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card variant="default" className="p-8 text-center text-slate-400 text-xs">
                Select any equipment from the inventory directory to compute diminishing depreciation tables, view AMC dates, or log preventive repairs.
              </Card>
            )}
          </div>
        </div>
      )}

      {activeTab === 'vehicles' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Vehicles List */}
          <Card variant="default" className="lg:col-span-2 overflow-hidden">
            <CardHeader>
              <CardTitle className="text-sm">Logistics Transport Fleet</CardTitle>
              <CardDescription>Comprehensive registry of 30 delivery vans, forklifts, and cargo trucks</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-900 text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100 dark:border-slate-900">
                      <th className="px-6 py-3">Vehicle Details</th>
                      <th className="px-6 py-3">Registration No</th>
                      <th className="px-6 py-3">Assigned Captain</th>
                      <th className="px-6 py-3">Location</th>
                      <th className="px-6 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-900 text-xs">
                    {vehicles.slice(0, 10).map((v) => (
                      <tr 
                        key={v.id} 
                        className={`hover:bg-slate-50/50 dark:hover:bg-slate-900/10 cursor-pointer transition-colors ${selectedVehicle?.id === v.id ? 'bg-blue-50/25 dark:bg-blue-900/5' : ''}`}
                        onClick={() => setSelectedVehicle(v)}
                      >
                        <td className="px-6 py-3.5">
                          <span className="font-bold text-slate-800 dark:text-white block">{v.name}</span>
                          <span className="text-[10px] text-slate-400 block">{v.type}</span>
                        </td>
                        <td className="px-6 py-3.5 font-mono text-slate-500">{v.regNumber}</td>
                        <td className="px-6 py-3.5 text-slate-700 dark:text-slate-350 font-medium">{v.driverName}</td>
                        <td className="px-6 py-3.5 text-slate-500">{v.currentLocation}</td>
                        <td className="px-6 py-3.5">
                          <Badge variant={v.condition === 'Excellent' ? 'success' : 'warning'}>{v.condition}</Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          {/* Vehicle Workspace (Fuel logs & Trips) */}
          <div className="space-y-6">
            {selectedVehicle ? (
              <Card variant="default">
                <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-900">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs text-slate-400">{selectedVehicle.regNumber}</span>
                    <Badge variant={selectedVehicle.condition === 'Excellent' ? 'success' : 'warning'}>{selectedVehicle.condition}</Badge>
                  </div>
                  <CardTitle className="text-base font-black text-slate-800 dark:text-white mt-1.5">{selectedVehicle.name}</CardTitle>
                  <CardDescription className="text-xs pt-1">Driver: {selectedVehicle.driverName} | AMC Roster schedule</CardDescription>
                </CardHeader>

                <CardContent className="pt-4 space-y-5 text-xs">
                  {/* Actions buttons */}
                  <div className="flex gap-2">
                    <Button variant="outline" size="xs" className="flex-1 text-[11px]" onClick={() => setIsFuelOpen(true)}>
                      <Fuel className="w-3.5 h-3.5 mr-1.5 text-amber-500" />
                      Log Fuel Refill
                    </Button>
                    <Button variant="outline" size="xs" className="flex-1 text-[11px]" onClick={() => setIsTripOpen(true)}>
                      <Navigation className="w-3.5 h-3.5 mr-1.5 text-indigo-500" />
                      Schedule Route Trip
                    </Button>
                  </div>

                  {/* Fuel Logs list */}
                  <div className="space-y-2">
                    <h4 className="font-bold text-[10px] text-slate-400 uppercase tracking-wider">Fuel logs</h4>
                    <div className="space-y-1.5">
                      {selectedVehicle.fuelLogs.map((f, idx) => (
                        <div key={idx} className="flex justify-between items-center bg-slate-50 dark:bg-slate-900 px-3 py-2 rounded-md">
                          <div>
                            <span className="font-bold text-slate-700 dark:text-slate-350 block">Odometer: {f.odometer} km</span>
                            <span className="text-[9px] text-slate-400 font-mono block">{f.date}</span>
                          </div>
                          <div className="text-right">
                            <span className="font-bold text-amber-600 block">₹{f.amount.toLocaleString()}</span>
                            <span className="text-[9px] text-slate-400 block">{f.litres} Litres</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Active & Historical Trips list */}
                  <div className="space-y-2 pt-3 border-t border-slate-100 dark:border-slate-900">
                    <h4 className="font-bold text-[10px] text-slate-400 uppercase tracking-wider">Transport trips Roster</h4>
                    <div className="space-y-1.5">
                      {selectedVehicle.trips.map((t, idx) => (
                        <div key={idx} className="bg-slate-50 dark:bg-slate-900 px-3 py-2 rounded-md border border-slate-100 dark:border-slate-800">
                          <div className="flex justify-between items-center mb-0.5">
                            <span className="font-bold text-slate-700 dark:text-slate-350 block">{t.route}</span>
                            <Badge variant={t.status === 'Completed' ? 'success' : 'warning'}>{t.status}</Badge>
                          </div>
                          <div className="flex justify-between text-[10px] text-slate-400">
                            <span>Distance: {t.distance} km</span>
                            <span>{t.date}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card variant="default" className="p-8 text-center text-slate-400 text-xs">
                Select any cargo vehicle from the fleet registry to view trip logs, insurance covers, or append new fuel fills.
              </Card>
            )}
          </div>
        </div>
      )}

      {/* Log prevent Repair AMC Modal */}
      {isMaintOpen && selectedAsset && (
        <div className="fixed inset-0 bg-slate-950/60 flex items-center justify-center p-4 z-50">
          <Card variant="glass" className="w-full max-w-sm">
            <CardHeader>
              <CardTitle className="text-sm">Log AMC Preventive Maintenance</CardTitle>
              <CardDescription>Records general repair, parts replacement, and tuning logs</CardDescription>
            </CardHeader>
            <form onSubmit={handleMaintenanceSubmit}>
              <CardContent className="space-y-4 text-xs">
                <div className="space-y-1">
                  <label className="font-bold text-slate-600 dark:text-slate-300 block">Cost of Service (INR)</label>
                  <input 
                    type="number"
                    className="w-full p-2 border border-slate-200 dark:border-slate-800 rounded bg-white dark:bg-slate-900 text-slate-800 dark:text-white"
                    value={maintForm.cost}
                    onChange={(e) => setMaintForm({ ...maintForm, cost: Number(e.target.value) })}
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-600 dark:text-slate-300 block">Technician / AMC Provider</label>
                  <input 
                    type="text"
                    className="w-full p-2 border border-slate-200 dark:border-slate-800 rounded bg-white dark:bg-slate-900 text-slate-800 dark:text-white"
                    value={maintForm.tech}
                    onChange={(e) => setMaintForm({ ...maintForm, tech: e.target.value })}
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-600 dark:text-slate-300 block">Work / Service Details</label>
                  <textarea 
                    className="w-full p-2 border border-slate-200 dark:border-slate-800 rounded bg-white dark:bg-slate-900 text-slate-800 dark:text-white"
                    rows={3}
                    placeholder="Describe diagnostic checks, lubricant fills, or part replacements..."
                    value={maintForm.details}
                    onChange={(e) => setMaintForm({ ...maintForm, details: e.target.value })}
                    required
                  />
                </div>

                <div className="flex gap-2 pt-2 justify-end">
                  <Button variant="outline" type="button" onClick={() => setIsMaintOpen(false)}>Cancel</Button>
                  <Button variant="primary" type="submit">Submit Log</Button>
                </div>
              </CardContent>
            </form>
          </Card>
        </div>
      )}

      {/* Log Fuel Modal */}
      {isFuelOpen && selectedVehicle && (
        <div className="fixed inset-0 bg-slate-950/60 flex items-center justify-center p-4 z-50">
          <Card variant="glass" className="w-full max-w-sm">
            <CardHeader>
              <CardTitle className="text-sm">Log Fuel Inflow</CardTitle>
              <CardDescription>Record fuel slip details for MH regional fleet logs</CardDescription>
            </CardHeader>
            <form onSubmit={handleFuelSubmit}>
              <CardContent className="space-y-4 text-xs">
                <div className="space-y-1">
                  <label className="font-bold text-slate-600 dark:text-slate-300">Odometer Reading (km)</label>
                  <input 
                    type="number"
                    className="w-full p-2 border border-slate-200 dark:border-slate-800 rounded bg-white dark:bg-slate-900 text-slate-800"
                    value={fuelForm.odometer}
                    onChange={(e) => setFuelForm({ ...fuelForm, odometer: Number(e.target.value) })}
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="font-bold text-slate-600 dark:text-slate-300">Litres Inflow</label>
                    <input 
                      type="number"
                      className="w-full p-2 border border-slate-200 dark:border-slate-800 rounded bg-white dark:bg-slate-900 text-slate-800"
                      value={fuelForm.litres}
                      onChange={(e) => setFuelForm({ ...fuelForm, litres: Number(e.target.value) })}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-slate-600 dark:text-slate-300">Total Amount (INR)</label>
                    <input 
                      type="number"
                      className="w-full p-2 border border-slate-200 dark:border-slate-800 rounded bg-white dark:bg-slate-900 text-slate-800"
                      value={fuelForm.amount}
                      onChange={(e) => setFuelForm({ ...fuelForm, amount: Number(e.target.value) })}
                    />
                  </div>
                </div>

                <div className="flex gap-2 pt-2 justify-end">
                  <Button variant="outline" type="button" onClick={() => setIsFuelOpen(false)}>Cancel</Button>
                  <Button variant="primary" type="submit">Log Slip</Button>
                </div>
              </CardContent>
            </form>
          </Card>
        </div>
      )}

      {/* Log Trip Modal */}
      {isTripOpen && selectedVehicle && (
        <div className="fixed inset-0 bg-slate-950/60 flex items-center justify-center p-4 z-50">
          <Card variant="glass" className="w-full max-w-sm">
            <CardHeader>
              <CardTitle className="text-sm">Schedule Route Route</CardTitle>
              <CardDescription>Allocate logistics dispatch loops to assigned captain</CardDescription>
            </CardHeader>
            <form onSubmit={handleTripSubmit}>
              <CardContent className="space-y-4 text-xs">
                <div className="space-y-1">
                  <label className="font-bold text-slate-600 dark:text-slate-300 block">Dispatch Route / Destination</label>
                  <input 
                    type="text"
                    className="w-full p-2 border border-slate-200 dark:border-slate-800 rounded bg-white dark:bg-slate-900 text-slate-800"
                    value={tripForm.route}
                    onChange={(e) => setTripForm({ ...tripForm, route: e.target.value })}
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="font-bold text-slate-600 dark:text-slate-300">Est. Distance (km)</label>
                    <input 
                      type="number"
                      className="w-full p-2 border border-slate-200 dark:border-slate-800 rounded bg-white dark:bg-slate-900 text-slate-800"
                      value={tripForm.distance}
                      onChange={(e) => setTripForm({ ...tripForm, distance: Number(e.target.value) })}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-slate-600 dark:text-slate-300">Trip Stage Status</label>
                    <select 
                      className="w-full p-2 border border-slate-200 dark:border-slate-800 rounded bg-white dark:bg-slate-900 text-slate-800"
                      value={tripForm.status}
                      onChange={(e) => setTripForm({ ...tripForm, status: e.target.value as any })}
                    >
                      <option value="Scheduled">Scheduled</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Completed">Completed</option>
                    </select>
                  </div>
                </div>

                <div className="flex gap-2 pt-2 justify-end">
                  <Button variant="outline" type="button" onClick={() => setIsTripOpen(false)}>Cancel</Button>
                  <Button variant="primary" type="submit">Schedule Trip</Button>
                </div>
              </CardContent>
            </form>
          </Card>
        </div>
      )}

      {/* Add Asset Modal */}
      {isAddAssetOpen && (
        <div className="fixed inset-0 bg-slate-950/60 flex items-center justify-center p-4 z-50">
          <Card variant="glass" className="w-full max-w-md">
            <CardHeader>
              <CardTitle className="text-sm">Register Capital Equipment</CardTitle>
              <CardDescription>Record machinery, mobile equipment, or IT assets into core inventory</CardDescription>
            </CardHeader>
            <form onSubmit={handleAddAssetSubmit}>
              <CardContent className="space-y-4 text-xs">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="font-bold text-slate-600 dark:text-slate-300">Asset Name</label>
                    <input 
                      type="text"
                      className="w-full p-2 border border-slate-200 dark:border-slate-800 rounded bg-white dark:bg-slate-900 text-slate-800"
                      value={newAssetForm.name}
                      onChange={(e) => setNewAssetForm({ ...newAssetForm, name: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-slate-600 dark:text-slate-300">Serial Number</label>
                    <input 
                      type="text"
                      className="w-full p-2 border border-slate-200 dark:border-slate-800 rounded bg-white dark:bg-slate-900 text-slate-800"
                      value={newAssetForm.serialNumber}
                      onChange={(e) => setNewAssetForm({ ...newAssetForm, serialNumber: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-slate-600 dark:text-slate-300">Asset Type</label>
                    <select 
                      className="w-full p-2 border border-slate-200 dark:border-slate-800 rounded bg-white dark:bg-slate-900 text-slate-800"
                      value={newAssetForm.type}
                      onChange={(e) => setNewAssetForm({ ...newAssetForm, type: e.target.value as any })}
                    >
                      <option value="Laptop">Laptop</option>
                      <option value="Desktop">Desktop</option>
                      <option value="Mobile">Mobile</option>
                      <option value="Furniture">Furniture</option>
                      <option value="Vehicle">Vehicle</option>
                      <option value="Machinery">Heavy Machinery</option>
                      <option value="Barcode Scanner">Barcode Scanner</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-slate-600 dark:text-slate-300">Acquisition Cost (INR)</label>
                    <input 
                      type="number"
                      className="w-full p-2 border border-slate-200 dark:border-slate-800 rounded bg-white dark:bg-slate-900 text-slate-800"
                      value={newAssetForm.purchaseCost}
                      onChange={(e) => setNewAssetForm({ ...newAssetForm, purchaseCost: Number(e.target.value) })}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-slate-600 dark:text-slate-300">Warranty Expiry</label>
                    <input 
                      type="date"
                      className="w-full p-2 border border-slate-200 dark:border-slate-800 rounded bg-white dark:bg-slate-900 text-slate-800"
                      value={newAssetForm.warrantyExpiry}
                      onChange={(e) => setNewAssetForm({ ...newAssetForm, warrantyExpiry: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-slate-600 dark:text-slate-300">AMC Expiry</label>
                    <input 
                      type="date"
                      className="w-full p-2 border border-slate-200 dark:border-slate-800 rounded bg-white dark:bg-slate-900 text-slate-800"
                      value={newAssetForm.amcExpiry}
                      onChange={(e) => setNewAssetForm({ ...newAssetForm, amcExpiry: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-slate-600 dark:text-slate-300">Depreciation Rate (%)</label>
                    <input 
                      type="number"
                      className="w-full p-2 border border-slate-200 dark:border-slate-800 rounded bg-white dark:bg-slate-900 text-slate-800"
                      value={newAssetForm.depreciationRate}
                      onChange={(e) => setNewAssetForm({ ...newAssetForm, depreciationRate: Number(e.target.value) })}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-slate-600 dark:text-slate-300">Maintenance Cycle</label>
                    <select 
                      className="w-full p-2 border border-slate-200 dark:border-slate-800 rounded bg-white dark:bg-slate-900 text-slate-800"
                      value={newAssetForm.maintenanceSchedule}
                      onChange={(e) => setNewAssetForm({ ...newAssetForm, maintenanceSchedule: e.target.value as any })}
                    >
                      <option value="Monthly">Monthly</option>
                      <option value="Quarterly">Quarterly</option>
                      <option value="Semi-Annually">Semi-Annually</option>
                      <option value="Annually">Annually</option>
                    </select>
                  </div>
                </div>

                <div className="flex gap-2 pt-2 justify-end">
                  <Button variant="outline" type="button" onClick={() => setIsAddAssetOpen(false)}>Cancel</Button>
                  <Button variant="primary" type="submit">Compile Registry</Button>
                </div>
              </CardContent>
            </form>
          </Card>
        </div>
      )}

    </div>
  );
};
