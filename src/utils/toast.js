// src/utils/showToast.js
import { toast } from 'react-hot-toast';
import { CustomToast } from '../components/CustomToast';

export const showToast = ({ type, title, message, onUndo }) => {
  toast.custom((t) => (
    <CustomToast 
      t={t} 
      type={type} 
      title={title} 
      message={message} 
      onUndo={onUndo} 
    />
  ), {
    position: 'top-right',
    duration: type === 'undo' ? 8000 : 4000, // Undo dia asio 8 segondra
  });
};