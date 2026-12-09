// src/components/CustomToast.jsx
import React from 'react';
import { CheckCircle2, XCircle, Info, AlertTriangle, RotateCcw, X } from 'lucide-react'; 
import { toast } from 'react-hot-toast'; // <-- ITY NO AMPIO

export const CustomToast = ({ t, type, title, message, onUndo }) => {
  // Famaritana ny icon araka ny type
  const renderIcon = () => {
    const iconProps = { size: 24, className: "toast-icon" };
    switch (type) {
      case 'success': return <CheckCircle2 {...iconProps} color="#22c55e" />;
      case 'error': return <XCircle {...iconProps} color="#ef4444" />;
      case 'warning': return <AlertTriangle {...iconProps} color="#f59e0b" />;
      case 'undo': return <RotateCcw {...iconProps} color="#8b5cf6" />;
      default: return <Info {...iconProps} color="#3b82f6" />;
    }
  };

  return (
    <div className={`custom-toast ${type} ${t.visible ? 'animate-enter' : 'animate-leave'}`}>
      <div className="toast-content">
        <div className="toast-icon-wrapper">
          {renderIcon()}
        </div>
        <div className="toast-text">
          <h4>{title}</h4>
          <p>{message}</p>
        </div>
      </div>
      
      <div className="toast-actions">
        {type === 'undo' && (
          <button 
            onClick={() => { 
              if(onUndo) onUndo(); 
              toast.dismiss(t.id); // Manidy ny toast rehefa avy nanindry
            }} 
            className="undo-btn"
          >
            Undo
          </button>
        )}
        <button onClick={() => toast.dismiss(t.id)} className="close-btn">
          <X size={16} />
        </button>
      </div>
    </div>
  );
};