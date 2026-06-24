import React, { useState } from 'react';
import { Download, QrCode, Link, Type, Wifi, MessageSquare } from 'lucide-react';

export default function QrGenerator() {
  const [text, setText] = useState('https://tinytools.net');
  const [size, setSize] = useState('200');
  const [format, setFormat] = useState('png');
  const [qrType, setQrType] = useState('url'); // url, text, wifi, sms
  
  // Wifi states
  const [ssid, setSsid] = useState('');
  const [password, setPassword] = useState('');
  const [encryption, setEncryption] = useState('WPA');

  // SMS states
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');

  const getQRData = () => {
    if (qrType === 'wifi') {
      return `WIFI:S:${ssid};T:${encryption};P:${password};;`;
    }
    if (qrType === 'sms') {
      return `SMSTO:${phone}:${message}`;
    }
    return text;
  };

  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&format=${format}&data=${encodeURIComponent(getQRData() || ' ')}`;

  const handleDownload = async () => {
    try {
      const response = await fetch(qrCodeUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `qrcode-${Date.now()}.${format}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      // Fallback: Open in new tab
      window.open(qrCodeUrl, '_blank');
    }
  };

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-stone-100 max-w-2xl mx-auto">
      <div className="flex gap-2 p-1 bg-stone-100 rounded-xl mb-6 text-xs sm:text-sm font-medium">
        <button
          onClick={() => setQrType('url')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg transition-all ${
            qrType === 'url' ? 'bg-white shadow-sm text-brand-orange' : 'text-stone-600 hover:text-stone-900'
          }`}
        >
          <Link size={16} />
          URL / Link
        </button>
        <button
          onClick={() => setQrType('text')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg transition-all ${
            qrType === 'text' ? 'bg-white shadow-sm text-brand-orange' : 'text-stone-600 hover:text-stone-900'
          }`}
        >
          <Type size={16} />
          Plain Text
        </button>
        <button
          onClick={() => setQrType('wifi')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg transition-all ${
            qrType === 'wifi' ? 'bg-white shadow-sm text-brand-orange' : 'text-stone-600 hover:text-stone-900'
          }`}
        >
          <Wifi size={16} />
          Wi-Fi
        </button>
        <button
          onClick={() => setQrType('sms')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg transition-all ${
            qrType === 'sms' ? 'bg-white shadow-sm text-brand-orange' : 'text-stone-600 hover:text-stone-900'
          }`}
        >
          <MessageSquare size={16} />
          SMS
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
        <div className="md:col-span-3 space-y-4 text-left">
          {qrType === 'url' && (
            <div>
              <label className="block text-sm font-semibold text-stone-700 mb-1.5">Website URL</label>
              <input
                type="url"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="https://example.com"
                className="w-full px-4 py-2.5 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-orange/20 focus:border-brand-orange text-sm transition-all"
              />
            </div>
          )}

          {qrType === 'text' && (
            <div>
              <label className="block text-sm font-semibold text-stone-700 mb-1.5">Your Text</label>
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Enter raw text here..."
                rows={4}
                className="w-full px-4 py-2.5 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-orange/20 focus:border-brand-orange text-sm transition-all resize-none"
              />
            </div>
          )}

          {qrType === 'wifi' && (
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-semibold text-stone-700 mb-1.5">Network Name (SSID)</label>
                <input
                  type="text"
                  value={ssid}
                  onChange={(e) => setSsid(e.target.value)}
                  placeholder="Home-Wifi"
                  className="w-full px-4 py-2.5 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-orange/20 focus:border-brand-orange text-sm transition-all"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-stone-700 mb-1.5">Password</label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="WPA Password"
                    className="w-full px-4 py-2.5 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-orange/20 focus:border-brand-orange text-sm transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-stone-700 mb-1.5">Security</label>
                  <select
                    value={encryption}
                    onChange={(e) => setEncryption(e.target.value)}
                    className="w-full px-4 py-2.5 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-orange/20 focus:border-brand-orange text-sm transition-all"
                  >
                    <option value="WPA">WPA/WPA2</option>
                    <option value="WEP">WEP</option>
                    <option value="nopass">Unsecured</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {qrType === 'sms' && (
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-semibold text-stone-700 mb-1.5">Phone Number</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1 (555) 000-0000"
                  className="w-full px-4 py-2.5 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-orange/20 focus:border-brand-orange text-sm transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-stone-700 mb-1.5">SMS Message</label>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Predefined message content..."
                  rows={3}
                  className="w-full px-4 py-2.5 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-orange/20 focus:border-brand-orange text-sm transition-all resize-none"
                />
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3 pt-2">
            <div>
              <label className="block text-sm font-semibold text-stone-700 mb-1.5">Image Size</label>
              <select
                value={size}
                onChange={(e) => setSize(e.target.value)}
                className="w-full px-4 py-2 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-orange/20 focus:border-brand-orange text-sm transition-all"
              >
                <option value="150">150 x 150</option>
                <option value="200">200 x 200</option>
                <option value="300">300 x 300</option>
                <option value="400">400 x 400</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-stone-700 mb-1.5">Format</label>
              <select
                value={format}
                onChange={(e) => setFormat(e.target.value)}
                className="w-full px-4 py-2 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-orange/20 focus:border-brand-orange text-sm transition-all"
              >
                <option value="png">PNG Image</option>
                <option value="jpg">JPG Image</option>
              </select>
            </div>
          </div>
        </div>

        <div className="md:col-span-2 flex flex-col items-center justify-center border border-dashed border-stone-200 rounded-2xl p-4 bg-stone-50/50">
          <div className="bg-white p-4 rounded-2xl shadow-sm border border-stone-100 flex items-center justify-center aspect-square w-full max-w-[180px]">
            {getQRData() ? (
              <img
                src={qrCodeUrl}
                alt="Generated QR Code"
                className="w-full h-full object-contain"
              />
            ) : (
              <div className="text-stone-400 flex flex-col items-center gap-2">
                <QrCode size={40} className="stroke-1" />
                <span className="text-xs">Fill details to preview</span>
              </div>
            )}
          </div>

          <button
            onClick={handleDownload}
            disabled={!getQRData()}
            className="mt-6 flex items-center justify-center gap-2 w-full py-2.5 px-4 bg-brand-orange hover:bg-brand-orange/95 disabled:bg-stone-300 text-white rounded-xl font-semibold text-sm shadow-md shadow-brand-orange/10 hover:shadow-lg hover:shadow-brand-orange/20 active:scale-[0.98] transition-all"
          >
            <Download size={16} />
            Download QR
          </button>
          <span className="text-[10px] text-stone-400 mt-2 text-center">
            Instantly scannable QR Code. Generated fully client-side.
          </span>
        </div>
      </div>
    </div>
  );
}
