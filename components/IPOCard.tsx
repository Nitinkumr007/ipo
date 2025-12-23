
import React from 'react';
import { IPODetails } from '../types';
import IPOStatusBadge from './IPOStatusBadge';
import { Users, Info } from 'lucide-react';

interface Props {
  ipo: IPODetails;
  onViewDetails: (ipo: IPODetails) => void;
}

const IPOCard: React.FC<Props> = ({ ipo, onViewDetails }) => {
  const isSme = ipo.segment === 'SME';
  const totalSub = ipo.subscriptionRatio?.total || '0.00x';

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden hover:shadow-lg transition-all flex flex-col group">
      <div className="p-5 flex-1">
        <div className="flex justify-between items-start mb-3">
          <div className="flex flex-col gap-1">
            <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${isSme ? 'bg-orange-100 text-orange-700' : 'bg-indigo-100 text-indigo-700'} w-fit`}>
              {ipo.segment}
            </span>
            <h3 className="text-lg font-bold text-slate-800 leading-tight group-hover:text-indigo-600 transition-colors">
              {ipo.name}
            </h3>
          </div>
          <IPOStatusBadge status={ipo.status} />
        </div>

        <div className="grid grid-cols-2 gap-y-4 gap-x-2 mt-4">
          <div className="space-y-0.5">
            <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Price Band</p>
            <p className="text-sm font-bold text-slate-700">{ipo.priceBand}</p>
          </div>
          <div className="space-y-0.5">
            <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Issue Size</p>
            <p className="text-sm font-bold text-slate-700">{ipo.issueSize}</p>
          </div>
          <div className="space-y-0.5">
            <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Total Sub.</p>
            <div className="flex items-center gap-1.5">
              <Users className="w-3 h-3 text-indigo-500" />
              <p className="text-sm font-bold text-indigo-600">{totalSub}</p>
            </div>
          </div>
          <div className="space-y-0.5">
            <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">GMP (Est.)</p>
            <p className="text-sm font-bold text-emerald-600">{ipo.gmp || 'TBD'}</p>
          </div>
        </div>
      </div>

      <div className="px-5 py-4 bg-slate-50 border-t border-slate-100 flex justify-between items-center">
        <div className="text-[11px] text-slate-500 font-medium">
          Close: <span className="text-slate-700">{ipo.closeDate}</span>
        </div>
        <button 
          onClick={() => onViewDetails(ipo)}
          className="bg-white border border-slate-200 hover:border-indigo-600 hover:text-indigo-600 px-3 py-1.5 rounded-lg text-xs font-bold transition-all shadow-sm flex items-center gap-1.5"
        >
          <Info className="w-3 h-3" />
          Full Details
        </button>
      </div>
    </div>
  );
};

export default IPOCard;
