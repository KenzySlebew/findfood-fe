import React, { useEffect } from 'react';
import { Send, X } from 'lucide-react';
import { formatRupiah } from '../../utils/editorialLogic';

export interface SimulatedVendorOffer {
  id: string;
  initials: string;
  name: string;
  pricePerPax: number;
  tag: string;
  packaging: string;
  bonus: string;
  highlights: string[];
}

export const SIMULATED_VENDOR_OFFERS: ReadonlyArray<SimulatedVendorOffer> = [
  {
    id: 'sim-kb',
    initials: 'KB',
    name: 'Kurnia Boga Mandiri',
    pricePerPax: 42000,
    tag: 'Penawaran Hemat',
    packaging: 'Eco Kraft Sekat 5',
    bonus: 'Puding mangga per porsi',
    highlights: [
      'Bonus puding mangga sesuai jumlah porsi',
      'Jadwal tiba H-30 menit sebelum acara',
      'Tersedia opsi penyesuaian sambal terpisah',
    ],
  },
  {
    id: 'sim-dk',
    initials: 'DK',
    name: 'Dapur Kemang Signature',
    pricePerPax: 45000,
    tag: 'Sesuai Pagu',
    packaging: 'Biodegradable Bebas Plastik',
    bonus: 'Alat makan kayu & tisu basah',
    highlights: [
      'Kemasan food-grade ramah lingkungan',
      'Dilengkapi alat makan kayu dan tisu basah',
      'Label komposisi menu dan alergen di tutup box',
    ],
  },
  {
    id: 'sim-lr',
    initials: 'LR',
    name: 'Larasati Royal Catering',
    pricePerPax: 44500,
    tag: 'Opsi Tester',
    packaging: 'Executive Matte Box',
    bonus: 'Sesi tester menu sebelum acara',
    highlights: [
      'Tersedia opsi kirim sampel tester H-2',
      'Pengantaran dengan kotak insulasi hangat',
      'Fleksibel untuk tambahan menu vegetarian',
    ],
  },
];

interface VendorChatModalProps {
  vendorName: string | null;
  messages: Array<{ sender: 'user' | 'vendor'; text: string; time: string }>;
  inputValue: string;
  onChangeInput: (val: string) => void;
  onSend: () => void;
  onClose: () => void;
}

export const VendorChatModal: React.FC<VendorChatModalProps> = ({
  vendorName,
  messages,
  inputValue,
  onChangeInput,
  onSend,
  onClose,
}) => {
  useEffect(() => {
    if (!vendorName) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [vendorName, onClose]);

  if (!vendorName) return null;

  return (
    <div
      className="saji-editorial-overlay fixed inset-0 z-50 bg-[#152D18]/75 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="vendor-chat-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-[#FBF8F1] text-[#152D18] rounded-[28px] max-w-md w-full shadow-2xl border border-[#152D18]/16 flex flex-col overflow-hidden h-[500px]">
        <div className="p-4 bg-[#152D18] text-[#F5F0E3] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-full bg-[#C8E29D] text-[#152D18] flex items-center justify-center font-bold text-xs shrink-0">
              {vendorName.substring(0, 2).toUpperCase()}
            </div>
            <div className="min-w-0">
              <h2 id="vendor-chat-title" className="text-sm font-bold truncate">
                {vendorName}
              </h2>
              <p className="text-[12px] text-[#C2D0BD]">Simulasi Chat Negosiasi</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup jendela chat"
            className="w-10 h-10 rounded-full bg-[#1E3C22] text-[#F5F0E3] flex items-center justify-center hover:bg-[#2D5E2F] transition-colors shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-[#F5F0E3]">
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[82%] p-3 rounded-[16px] text-[13px] leading-relaxed ${
                  msg.sender === 'user'
                    ? 'bg-[#152D18] text-[#F5F0E3]'
                    : 'bg-[#FBF8F1] text-[#152D18] border border-[#152D18]/12'
                }`}
              >
                {msg.text}
              </div>
              <span className="text-[12px] text-[#465445] mt-1 px-1 ed-tabular">{msg.time}</span>
            </div>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSend();
          }}
          className="p-3 bg-[#FBF8F1] border-t border-[#152D18]/12 flex items-center gap-2"
        >
          <label htmlFor="planner-chat-input" className="sr-only">
            Tulis pesan negosiasi
          </label>
          <input
            id="planner-chat-input"
            type="text"
            value={inputValue}
            onChange={(e) => onChangeInput(e.target.value)}
            placeholder="Tulis catatan alergi atau pertanyaan..."
            className="flex-1 bg-[#F5F0E3] px-4 py-2.5 rounded-full text-[13px] text-[#152D18] placeholder:text-[#465445] border border-[#152D18]/15 ed-focus-dark"
          />
          <button
            type="submit"
            aria-label="Kirim pesan"
            className="w-11 h-11 rounded-full bg-[#C83814] hover:bg-[#AD2F0F] text-[#FAF6EC] flex items-center justify-center transition-colors shrink-0"
          >
            <Send className="w-4 h-4" aria-hidden="true" />
          </button>
        </form>
      </div>
    </div>
  );
};

interface VendorCompareModalProps {
  isOpen: boolean;
  pax: number;
  onClose: () => void;
}

export const VendorCompareModal: React.FC<VendorCompareModalProps> = ({
  isOpen,
  pax,
  onClose,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="saji-editorial-overlay fixed inset-0 z-50 bg-[#152D18]/75 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="vendor-compare-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-[#FBF8F1] text-[#152D18] rounded-[28px] max-w-4xl w-full p-6 sm:p-8 shadow-2xl border border-[#152D18]/16 max-h-[90vh] overflow-y-auto relative">
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup perbandingan vendor"
          className="absolute top-4 right-4 w-11 h-11 rounded-full bg-[#F5F0E3] flex items-center justify-center text-[#152D18] hover:bg-[#C8E29D]/50 transition-colors ed-focus-dark"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>

        <div className="pb-4 border-b border-[#152D18]/12 pr-12">
          <h2 id="vendor-compare-title" className="ed-font-display font-black text-2xl text-[#152D18]">
            Perbandingan Penawaran Mitra ({pax} Pax)
          </h2>
          <p className="text-[13px] text-[#465445] mt-1">
            Pratinjau simulasi perbandingan harga, kemasan, dan nilai tambah antar dapur.
          </p>
        </div>

        <div className="overflow-x-auto mt-4">
          <table className="w-full text-[13px] text-left">
            <thead>
              <tr className="border-b border-[#152D18]/15 text-[#465445]">
                <th className="py-3 pr-4 font-bold">Kriteria</th>
                {SIMULATED_VENDOR_OFFERS.map((offer) => (
                  <th key={offer.id} className="py-3 px-4 font-bold text-[#152D18]">
                    {offer.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#152D18]/10 ed-tabular">
              <tr>
                <td className="py-3 pr-4 font-bold text-[#152D18]">Harga per porsi</td>
                {SIMULATED_VENDOR_OFFERS.map((offer) => (
                  <td key={offer.id} className="py-3 px-4 font-bold text-[#152D18]">
                    {formatRupiah(offer.pricePerPax)}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 pr-4 font-bold text-[#152D18]">Estimasi total ({pax} pax)</td>
                {SIMULATED_VENDOR_OFFERS.map((offer) => (
                  <td key={offer.id} className="py-3 px-4 font-bold text-[#1F3B22]">
                    {formatRupiah(offer.pricePerPax * pax)}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 pr-4 font-bold text-[#152D18]">Kemasan</td>
                {SIMULATED_VENDOR_OFFERS.map((offer) => (
                  <td key={offer.id} className="py-3 px-4 text-[#465445]">
                    {offer.packaging}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 pr-4 font-bold text-[#152D18]">Nilai tambah</td>
                {SIMULATED_VENDOR_OFFERS.map((offer) => (
                  <td key={offer.id} className="py-3 px-4 text-[#465445]">
                    {offer.bonus}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>

        <div className="mt-6 pt-4 border-t border-[#152D18]/12 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-6 rounded-full bg-[#152D18] hover:bg-[#1E3C22] text-[#FAF6EC] text-sm font-bold transition-colors"
          >
            Tutup Komparasi
          </button>
        </div>
      </div>
    </div>
  );
};
