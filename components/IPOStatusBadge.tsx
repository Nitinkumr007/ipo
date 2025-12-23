
import React from 'react';

interface Props {
  status: 'Open' | 'Upcoming' | 'Closed' | 'Listed';
}

const IPOStatusBadge: React.FC<Props> = ({ status }) => {
  const styles = {
    Open: "bg-green-100 text-green-800 border-green-200",
    Upcoming: "bg-blue-100 text-blue-800 border-blue-200",
    Closed: "bg-gray-100 text-gray-800 border-gray-200",
    Listed: "bg-purple-100 text-purple-800 border-purple-200"
  };

  return (
    <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${styles[status]}`}>
      {status}
    </span>
  );
};

export default IPOStatusBadge;
