import { setLang, useHindi } from './lang.js'

export default function LanguageButton() {
  const { hi } = useHindi()
  return (
    <button type="button" className="lang-btn" lang={hi ? 'en' : 'hi'} onClick={() => setLang(hi ? 'en' : 'hi')}
      title={hi ? 'Show this page in English' : 'यह पेज हिंदी में देखें'}>{hi ? 'English' : 'हिंदी'}</button>
  )
}
