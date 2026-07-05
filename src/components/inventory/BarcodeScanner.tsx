import React, { useState, useEffect, useRef } from 'react';
import { useInventory, Product } from '../../context/InventoryContext';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { useToast } from '../ui/Toast';
import {
  Camera, Zap, RefreshCw, Layers, Database, Wifi, WifiOff,
  AlertCircle, CheckCircle, Volume2, ShieldCheck, Play, Pause, Trash2
} from 'lucide-react';

interface BarcodeScannerProps {
  onScanSuccess: (product: Product, barcode: string, qty?: number) => void;
  title?: string;
  subtitle?: string;
}

export const BarcodeScanner: React.FC<BarcodeScannerProps> = ({
  onScanSuccess,
  title = 'Hardware Barcode & Camera Hub',
  subtitle = 'Enterprise scanning control gate'
}) => {
  const { products } = useInventory();
  const { showToast } = useToast();

  const [scanMode, setScanMode] = useState<'camera' | 'usb' | 'bluetooth'>('camera');
  const [torchOn, setTorchOn] = useState(false);
  const [autoFocusOn, setAutoFocusOn] = useState(true);
  const [continuousScan, setContinuousScan] = useState(true);
  const [duplicateProtection, setDuplicateProtection] = useState(true);
  const [isOfflineMode, setIsOfflineMode] = useState(false);

  // Audio / Sound Beep Generator (HTML5 Web Audio API)
  const playBeep = (freq = 880, duration = 0.08) => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gainNode.gain.setValueAtTime(0.08, audioCtx.currentTime);
      
      oscillator.start();
      oscillator.stop(audioCtx.currentTime + duration);
    } catch (e) {
      console.warn('Audio feedback failed:', e);
    }
  };

  // Hardware Vibration Trigger
  const triggerVibration = () => {
    if (navigator.vibrate) {
      navigator.vibrate(100);
    } else {
      // Mock log for unsupported browser devices
      console.log('Mobile Vibration feedback triggered');
    }
  };

  // Offline Scanned Queue
  const [offlineQueue, setOfflineQueue] = useState<Array<{ barcode: string; time: string; productName: string }>>([]);

  // Scanning lockout state (duplicate protection)
  const lastScannedBarcode = useRef<string>('');
  const lastScannedTime = useRef<number>(0);
  const [scanningLocked, setScanningLocked] = useState(false);

  // USB / Bluetooth Scanner Keyboard Buffer Listeners
  const [manualInput, setManualInput] = useState('');

  useEffect(() => {
    let buffer = '';
    let lastKeyTime = Date.now();

    const handleKeyPress = (e: KeyboardEvent) => {
      // Ignore keypresses if focus is inside standard text input
      if (
        document.activeElement?.tagName === 'INPUT' ||
        document.activeElement?.tagName === 'TEXTAREA'
      ) {
        return;
      }

      const now = Date.now();
      // Scanners type extremely fast. If delay is too long, reset the buffer
      if (now - lastKeyTime > 150) {
        buffer = '';
      }
      lastKeyTime = now;

      if (e.key === 'Enter') {
        if (buffer.trim().length > 3) {
          e.preventDefault();
          processBarcode(buffer.trim());
          buffer = '';
        }
      } else if (e.key !== 'Shift') {
        buffer += e.key;
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [products, duplicateProtection, isOfflineMode, offlineQueue]);

  // Main Barcode Processing Core
  const processBarcode = (barcode: string) => {
    // 1. Duplicate Protection Checks
    const now = Date.now();
    if (duplicateProtection && lastScannedBarcode.current === barcode && now - lastScannedTime.current < 3000) {
      playBeep(330, 0.25); // low pitch error buzzer
      showToast('Scan Rejected', `Duplicate scan protection active for barcode ${barcode}. Try in 3 seconds.`, 'warning');
      return;
    }

    lastScannedBarcode.current = barcode;
    lastScannedTime.current = now;

    // 2. Perform Fast Lookup
    const matched = products.find((p) => p.barcode === barcode || p.sku === barcode || p.qrCode === barcode);

    if (!matched) {
      playBeep(330, 0.25); // buzzer
      showToast('Unknown Barcode', `Scanned code "${barcode}" not registered in Catalog Database.`, 'error');
      return;
    }

    // Success feedback
    playBeep(880, 0.08); // high pitch pleasant chime
    triggerVibration();

    // 3. Handle Offline Queue Mode
    if (isOfflineMode) {
      const newQueueItem = {
        barcode,
        time: new Date().toLocaleTimeString('en-IN'),
        productName: matched.name
      };
      setOfflineQueue((prev) => [...prev, newQueueItem]);
      showToast('Saved Offline', `Added ${matched.name} to dispatch offline queue.`, 'info');
      return;
    }

    // 4. Trigger Online Event Success Callback
    onScanSuccess(matched, barcode, 1);
  };

  // Sync Offline Queue to Live Inventory
  const syncOfflineQueue = () => {
    if (offlineQueue.length === 0) return;
    
    playBeep(1200, 0.15); // pleasant chime
    
    offlineQueue.forEach((item) => {
      const matched = products.find((p) => p.barcode === item.barcode);
      if (matched) {
        onScanSuccess(matched, item.barcode, 1);
      }
    });

    setOfflineQueue([]);
    showToast('Queue Synchronized', 'Offline buffer synced to inventory ledgers successfully!', 'success');
  };

  // Simulated Camera Auto Trigger list for testing convenience (e.g. Maggi, Tata, Amul)
  const popularBarcodes = [
    { label: 'Maggi Noodles', barcode: products[0]?.barcode || '8901030752101' },
    { label: 'Parle-G Gluco', barcode: products[1]?.barcode || '8901030312336' },
    { label: 'Amul Taaza Milk', barcode: products[2]?.barcode || '8901030541103' },
    { label: 'Tata Salt Bag', barcode: products[3]?.barcode || '8901030991104' },
    { label: 'Britannia Cookies', barcode: products[4]?.barcode || '8901030882105' }
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-left">
      
      {/* Visual scanning viewfinder feed (simulation) */}
      <div className="lg:col-span-7 flex flex-col space-y-4">
        <Card variant="default" className="relative overflow-hidden bg-slate-950 text-white border-0">
          <CardHeader className="bg-slate-900 border-b border-slate-850 pb-3 flex flex-row justify-between items-center">
            <div className="flex items-center gap-2">
              <Camera className="w-4 h-4 text-emerald-500 animate-pulse" />
              <div>
                <CardTitle className="text-xs text-white">{title}</CardTitle>
                <CardDescription className="text-[10px] text-slate-400">{subtitle}</CardDescription>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant={isOfflineMode ? 'warning' : 'success'} className="font-mono text-[9px] h-5">
                {isOfflineMode ? (
                  <span className="flex items-center gap-1"><WifiOff className="w-2.5 h-2.5" /> OFFLINE QUEUE</span>
                ) : (
                  <span className="flex items-center gap-1"><Wifi className="w-2.5 h-2.5" /> LIVE CONNECT</span>
                )}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="p-0 h-64 relative flex items-center justify-center">
            
            {scanMode === 'camera' ? (
              <>
                {/* Visual Video scan crosshair frame overlay */}
                <div className="absolute inset-0 bg-slate-950/60 flex items-center justify-center">
                  <div className="relative w-56 h-40 border-2 border-emerald-500/40 rounded-xl flex items-center justify-center">
                    {/* Crosshair corners */}
                    <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-emerald-500 -mt-[2px] -ml-[2px]" />
                    <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-emerald-500 -mt-[2px] -mr-[2px]" />
                    <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-emerald-500 -mb-[2px] -ml-[2px]" />
                    <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-emerald-500 -mb-[2px] -mr-[2px]" />

                    {/* Animated Scanning Sweep Laser */}
                    <div className="w-full h-[2px] bg-emerald-500 absolute top-0 shadow-[0_0_12px_#10b981] animate-[bounce_3s_infinite]" />

                    {/* Scanning Text overlay */}
                    <span className="text-[9px] font-mono uppercase tracking-widest text-emerald-500 animate-pulse font-extrabold bg-slate-950/80 px-2 py-0.5 rounded border border-emerald-500/30">
                      Viewfinder Active
                    </span>
                  </div>
                </div>

                {/* Torch indicator */}
                {torchOn && (
                  <div className="absolute top-4 right-4 p-2 bg-yellow-500/20 border border-yellow-500/40 rounded-full">
                    <Zap className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                  </div>
                )}

                {/* Autofocus indicator */}
                {autoFocusOn && (
                  <div className="absolute bottom-4 left-4 text-[9px] font-mono text-emerald-400 bg-slate-900/80 border border-emerald-500/20 px-2 py-1 rounded">
                    [AF: continuous]
                  </div>
                )}
              </>
            ) : (
              <div className="text-center p-6 space-y-3">
                <Database className="w-10 h-10 text-blue-500 mx-auto animate-pulse" />
                <h4 className="text-xs font-black">
                  {scanMode === 'usb' ? 'USB Keyboard Input Gate' : 'Bluetooth Terminal Gate'}
                </h4>
                <p className="text-[10px] text-slate-400 max-w-sm leading-normal">
                  Hardware scanners operate as custom keyboard controllers. Ensure your cursor is not inside text fields, scan any barcode on your device, and the gate will intercept.
                </p>
                <div className="flex gap-2 max-w-xs mx-auto">
                  <input
                    type="text"
                    value={manualInput}
                    onChange={(e) => setManualInput(e.target.value)}
                    placeholder="Manually test barcode entry..."
                    className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-3 py-1 text-xs text-white outline-none focus:border-blue-500"
                  />
                  <Button
                    size="sm"
                    className="h-8"
                    onClick={() => {
                      if (manualInput) {
                        processBarcode(manualInput);
                        setManualInput('');
                      }
                    }}
                  >
                    Input
                  </Button>
                </div>
              </div>
            )}
          </CardContent>

          {/* Quick Hardware simulation controllers */}
          <div className="p-4 bg-slate-900 border-t border-slate-850 flex items-center justify-between">
            <div className="flex gap-2">
              <Button
                size="sm"
                variant={scanMode === 'camera' ? 'default' : 'outline'}
                className="h-8 text-[10px] uppercase font-bold"
                onClick={() => setScanMode('camera')}
              >
                Camera Scanner
              </Button>
              <Button
                size="sm"
                variant={scanMode === 'usb' ? 'default' : 'outline'}
                className="h-8 text-[10px] uppercase font-bold"
                onClick={() => setScanMode('usb')}
              >
                USB Scanner Hook
              </Button>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => setTorchOn(!torchOn)}
                disabled={scanMode !== 'camera'}
                className={`p-2 rounded-lg border transition-colors cursor-pointer ${
                  torchOn ? 'bg-yellow-500/10 border-yellow-500 text-yellow-500' : 'border-slate-800 text-slate-400'
                }`}
                title="Toggle Torch (Flash)"
              >
                <Zap className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setAutoFocusOn(!autoFocusOn)}
                disabled={scanMode !== 'camera'}
                className={`p-2 rounded-lg border transition-colors cursor-pointer ${
                  autoFocusOn ? 'bg-emerald-500/10 border-emerald-500 text-emerald-500' : 'border-slate-800 text-slate-400'
                }`}
                title="Autofocus"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </Card>

        {/* Demo Barcode Generator helpers */}
        <Card variant="glass">
          <CardHeader className="py-3">
            <CardTitle className="text-xs">Quick Simulation Scanner Triggers</CardTitle>
            <CardDescription className="text-[9px]">Click these to simulate scanning actual FMCG product barcodes</CardDescription>
          </CardHeader>
          <CardContent className="py-2 px-4 pb-4 flex flex-wrap gap-2">
            {popularBarcodes.map((item, idx) => (
              <button
                key={idx}
                onClick={() => processBarcode(item.barcode)}
                className="cursor-pointer bg-white dark:bg-slate-900/60 hover:bg-slate-100 dark:hover:bg-slate-800 text-[10px] font-bold text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-800 px-2.5 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors"
              >
                <Volume2 className="w-3.5 h-3.5 text-blue-500" />
                <span>Scan {item.label}</span>
              </button>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Settings Panel & Offline Queue */}
      <div className="lg:col-span-5 space-y-4">
        
        {/* Toggleable Settings cards */}
        <Card variant="default">
          <CardHeader>
            <CardTitle className="text-xs">Scanner Engine Configurations</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 p-4">
            <div className="flex items-center justify-between text-xs font-semibold">
              <div>
                <span className="block text-slate-800 dark:text-slate-100">Duplicate Scan Lock</span>
                <span className="block text-[9px] text-slate-400 font-normal">Prevents identical scans for 3s</span>
              </div>
              <input
                type="checkbox"
                checked={duplicateProtection}
                onChange={(e) => setDuplicateProtection(e.target.checked)}
                className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
            </div>

            <div className="flex items-center justify-between text-xs font-semibold pt-2 border-t border-slate-100 dark:border-slate-900">
              <div>
                <span className="block text-slate-800 dark:text-slate-100">Continuous Scan Mode</span>
                <span className="block text-[9px] text-slate-400 font-normal">Allows rapid successive scan counts</span>
              </div>
              <input
                type="checkbox"
                checked={continuousScan}
                onChange={(e) => setContinuousScan(e.target.checked)}
                className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
            </div>

            <div className="flex items-center justify-between text-xs font-semibold pt-2 border-t border-slate-100 dark:border-slate-900">
              <div>
                <span className="block text-slate-800 dark:text-slate-100">Offline Queue Cache</span>
                <span className="block text-[9px] text-slate-400 font-normal">Stores in RAM; sync manually</span>
              </div>
              <input
                type="checkbox"
                checked={isOfflineMode}
                onChange={(e) => setIsOfflineMode(e.target.checked)}
                className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
            </div>
          </CardContent>
        </Card>

        {/* Offline Cache Checklist Queue */}
        <Card variant="default" className="flex flex-col h-64 overflow-hidden">
          <CardHeader className="bg-slate-50/50 dark:bg-slate-900/20 border-b border-slate-100 dark:border-slate-900 flex flex-row items-center justify-between py-3">
            <div>
              <CardTitle className="text-xs">Scanned Offline Cache Queue</CardTitle>
              <CardDescription className="text-[9px]">Checklist stores {offlineQueue.length} records</CardDescription>
            </div>
            {offlineQueue.length > 0 && (
              <button
                onClick={() => setOfflineQueue([])}
                className="p-1 rounded text-rose-500 hover:bg-rose-500/15 cursor-pointer"
                title="Clear Queue"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </CardHeader>
          
          <div className="flex-1 overflow-y-auto p-4 space-y-2">
            {offlineQueue.length > 0 ? (
              offlineQueue.map((item, idx) => (
                <div key={idx} className="flex justify-between items-center p-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 text-[11px] font-semibold text-slate-700 dark:text-slate-350">
                  <div>
                    <span className="block text-slate-900 dark:text-white truncate max-w-[160px]">{item.productName}</span>
                    <span className="block text-[9px] text-slate-400 font-mono">Code: {item.barcode}</span>
                  </div>
                  <span className="text-[9px] text-slate-400 font-mono">{item.time}</span>
                </div>
              ))
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center text-slate-400 text-xs py-8 font-sans">
                <Wifi className="w-8 h-8 text-slate-300 dark:text-slate-800 mb-1.5" />
                <span>Offline buffer queue is empty</span>
                <p className="text-[9px] text-slate-500 mt-1">Enable "Offline Queue Cache" to hold local scan batches</p>
              </div>
            )}
          </div>

          {offlineQueue.length > 0 && (
            <div className="p-3 border-t border-slate-100 dark:border-slate-900 bg-slate-55/60 dark:bg-slate-900/20">
              <Button size="sm" className="w-full text-xs" onClick={syncOfflineQueue}>
                <Layers className="w-3.5 h-3.5 mr-2" />
                Sync Scanned Queue ({offlineQueue.length} items)
              </Button>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};
