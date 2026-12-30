import { setCsatLang, useCsatLang } from './index.js'

// switches the CSAT guide, lessons and facts between English and Hindi
export default function LangButton() {
  const { hi, failed } = useCsatLang()
  return (
    <>
      <button type="button" className="lang-btn" lang={hi ? 'en' : 'hi'} onClick={() => setCsatLang(hi ? 'en' : 'hi')}
        title={hi ? 'Show the CSAT guide in English' : 'CSAT गाइड हिंदी में देखें'}>{hi ? 'English' : 'हिंदी'}</button>
      {failed && <p className="auth__msg auth__msg--error" role="alert">The Hindi version could not be loaded. Check your connection and try again.</p>}
    </>
  )
}
