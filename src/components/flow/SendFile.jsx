import { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { LanguageContext, withLangPrefix } from '../../context/LanguageContext.jsx';
import { offerFile } from '../../utils/smartFix/handoff.js';

export function useSendFile() {
  const navigate = useNavigate();
  const language = useContext(LanguageContext)?.language || 'en';
  return (file,to) => navigate(withLangPrefix('/'+to,language),{
    state:{transfer:offerFile(file,to)},
  });
}

export function SendFile({file, to}) {
  const send = useSendFile();
  return <button type="button" className="min-h-11 font-semibold underline" onClick={()=>send(file,to)}>
    Continue in {to === 'flow' ? 'Flow' : 'Smart Fix'} (leaves this workspace)
  </button>;
}
