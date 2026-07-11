import React, { useState, useEffect, useRef } from 'react';
import { useAppState } from '../context/AppContext';
import QRCode from 'qrcode';
import jsQR from 'jsqr';

interface SyncViewProps {
  onClose: () => void;
}

export const SyncView: React.FC<SyncViewProps> = ({ onClose }) => {
  const { getSyncString, mergeSyncString } = useAppState();
  const [activeTab, setActiveTab] = useState<'show' | 'scan'>('show');
  
  // Scanner state
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState<{ success: boolean; message: string } | null>(null);
  const [manualCode, setManualCode] = useState('');
  
  // Refs
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  
  const syncString = getSyncString();

  // Generate QR Code on canvas
  useEffect(() => {
    if (activeTab !== 'show' || !canvasRef.current) return;
    
    QRCode.toCanvas(
      canvasRef.current,
      syncString,
      {
        width: 280,
        margin: 2,
        color: {
          dark: '#0f172a', // Navy dark
          light: '#ffffff'
        }
      },
      (err) => {
        if (err) console.error('Failed to generate QR Code:', err);
      }
    );
  }, [syncString, activeTab]);

  // Video scanner loop using jsQR
  useEffect(() => {
    if (activeTab !== 'scan' || !isScanning) {
      stopScanner();
      return;
    }

    let stream: MediaStream | null = null;
    
    const startCamera = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' }
        });
        
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.setAttribute('playsinline', 'true'); // Required for iOS
          videoRef.current.play();
          animationFrameRef.current = requestAnimationFrame(scanTick);
        }
      } catch (err) {
        console.error('Camera access error:', err);
        setScanResult({
          success: false,
          message: 'Gagal mengakses kamera. Sila benarkan akses kamera atau gunakan kaedah tampal kod manual.'
        });
        setIsScanning(false);
      }
    };

    startCamera();

    return () => {
      stopScanner();
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [activeTab, isScanning]);

  const stopScanner = () => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
  };

  const scanTick = () => {
    if (!videoRef.current || !isScanning) return;
    
    const video = videoRef.current;
    
    if (video.readyState === video.HAVE_ENOUGH_DATA) {
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d');
      
      if (context) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        
        const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
        const code = jsQR(imageData.data, imageData.width, imageData.height, {
          inversionAttempts: 'dontInvert'
        });
        
        if (code && code.data) {
          handleDataMerge(code.data);
          return; // Stop scanning loop on success
        }
      }
    }
    
    animationFrameRef.current = requestAnimationFrame(scanTick);
  };

  const handleDataMerge = (codeString: string) => {
    stopScanner();
    setIsScanning(false);
    
    const success = mergeSyncString(codeString);
    
    if (success) {
      setScanResult({
        success: true,
        message: 'Penyelarasan Berjaya! Data log aktiviti telah digabungkan secara kronologi.'
      });
      // Automatically switch back to show tab after merge so the other user can scan the merged state (Step 3)
      setTimeout(() => {
        setActiveTab('show');
      }, 1500);
    } else {
      setScanResult({
        success: false,
        message: 'Format kod QR tidak sah atau ralat ketika menggabungkan data. Sila cuba lagi.'
      });
    }
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualCode.trim()) return;
    handleDataMerge(manualCode.trim());
    setManualCode('');
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(syncString);
    alert('Kod sync disalin ke papan klip peranti!');
  };

  return (
    <div className="max-w-md mx-auto px-4 py-8">
      {/* Top Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Penyelarasan Offline</span>
          <h2 className="text-lg font-bold text-slate-800 dark:text-slate-200">Hubungan QR P2P</h2>
        </div>
        <button 
          onClick={onClose}
          className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-lg font-bold"
        >
          ✖️
        </button>
      </div>

      {/* Tabs */}
      <div className="flex bg-slate-100 dark:bg-slate-900/60 p-1 rounded-xl mb-6">
        <button
          onClick={() => { setActiveTab('show'); stopScanner(); setIsScanning(false); }}
          className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all ${
            activeTab === 'show' 
              ? 'bg-white dark:bg-slate-800 text-teal-600 dark:text-teal-400 shadow-sm' 
              : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'
          }`}
        >
          📱 Papar Kod QR
        </button>
        <button
          onClick={() => setActiveTab('scan')}
          className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all ${
            activeTab === 'scan' 
              ? 'bg-white dark:bg-slate-800 text-teal-600 dark:text-teal-400 shadow-sm' 
              : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'
          }`}
        >
          📷 Imbas Kod Rakan
        </button>
      </div>

      {/* Instructions Accordion */}
      <div className="p-4 bg-teal-50/50 dark:bg-teal-950/10 border border-teal-100 dark:border-teal-900/20 rounded-2xl mb-6 text-xs text-teal-800 dark:text-teal-400 leading-relaxed">
        <h4 className="font-bold mb-1.5 flex items-center gap-1">📋 Panduan Handshake Penyelarasan (2 Hala):</h4>
        <ol className="list-decimal pl-4 flex flex-col gap-1">
          <li><strong>Peranti A</strong> papar Kod QR, <strong>Peranti B</strong> imbas QR tersebut.</li>
          <li>Data digabung pada <strong>Peranti B</strong>, dan <strong>Peranti B</strong> memaparkan QR baru.</li>
          <li><strong>Peranti A</strong> imbas QR baru pada <strong>Peranti B</strong> untuk penyelarasan penuh.</li>
        </ol>
      </div>

      {/* Show Tab */}
      {activeTab === 'show' && (
        <div className="glass-panel p-6 rounded-3xl shadow-md text-center flex flex-col items-center border border-slate-100 dark:border-slate-800/80">
          <span className="text-xs font-bold text-slate-400 mb-4">Kod QR Segerak Peranti Ini</span>
          
          <div className="bg-white p-3 rounded-2xl shadow-inner border border-slate-100 mb-5">
            <canvas ref={canvasRef} className="w-[240px] h-[240px] max-w-full" />
          </div>

          <div className="flex gap-2 w-full">
            <button
              onClick={copyToClipboard}
              className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold rounded-xl transition-all"
            >
              📋 Salin Kod String
            </button>
          </div>
        </div>
      )}

      {/* Scan Tab */}
      {activeTab === 'scan' && (
        <div className="flex flex-col gap-6">
          {/* Scanner view */}
          <div className="glass-panel p-5 rounded-3xl shadow-md text-center border border-slate-100 dark:border-slate-800/80 flex flex-col items-center">
            {isScanning ? (
              <div className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden bg-black shadow-inner">
                <video ref={videoRef} className="absolute inset-0 w-full h-full object-cover" />
                <div className="absolute inset-0 border-2 border-dashed border-teal-400 m-8 rounded-xl pointer-events-none animate-soft-pulse" />
              </div>
            ) : (
              <div className="w-full aspect-[4/3] rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-900 flex flex-col justify-center items-center p-6">
                <span className="text-4xl mb-2">📷</span>
                <span className="text-xs font-bold text-slate-500">Kamera dimatikan</span>
                <button
                  onClick={() => { setScanResult(null); setIsScanning(true); }}
                  className="mt-4 px-6 py-2.5 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold rounded-xl shadow-md transition-all"
                >
                  Aktifkan Kamera Pengimbas
                </button>
              </div>
            )}

            {isScanning && (
              <button
                onClick={() => { stopScanner(); setIsScanning(false); }}
                className="mt-4 px-5 py-2 bg-red-100 text-red-700 hover:bg-red-200 dark:bg-red-950/30 dark:text-red-400 text-xs font-bold rounded-xl transition-all"
              >
                Hentikan Kamera
              </button>
            )}

            {/* Scan results */}
            {scanResult && (
              <div className={`mt-4 p-4 rounded-xl border w-full text-xs font-medium ${
                scanResult.success 
                  ? 'bg-green-50 border-green-200 text-green-800 dark:bg-green-950/20 dark:border-green-900/20 dark:text-green-400' 
                  : 'bg-red-50 border-red-200 text-red-800 dark:bg-red-950/20 dark:border-red-900/20 dark:text-red-400'
              }`}>
                {scanResult.success ? '✅' : '❌'} {scanResult.message}
              </div>
            )}
          </div>

          {/* Manual Input Fallback */}
          <form onSubmit={handleManualSubmit} className="glass-panel p-5 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800/80">
            <h3 className="text-xs font-bold text-slate-400 mb-3">Tampal Kod Segerak Secara Manual:</h3>
            <textarea
              rows={3}
              placeholder="Tampal kod teks sync bermula dengan AD1| di sini..."
              value={manualCode}
              onChange={(e) => setManualCode(e.target.value)}
              className="w-full p-3 border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-950/50 rounded-xl text-xs font-mono focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
            <button
              type="submit"
              disabled={!manualCode.trim()}
              className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-bold rounded-xl mt-3 shadow-md transition-all"
            >
              Gabung Data Secara Manual 🤝
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
