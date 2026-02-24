export function getOrgId(): string {
  if (typeof window === 'undefined') return ''
  return localStorage.getItem('tt_license_key') || ''
}
